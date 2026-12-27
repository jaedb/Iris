import React from 'react';
import { render } from '../test-wrapper';
import { AllSearchResults } from '../../src/js/components/SearchResults';
import { getSearchResultKey } from '../../src/js/util/helpers';

const mockTerm = 'snowman';
let mockState;

jest.mock('redux-persist', () => ({
  ...jest.requireActual('redux-persist'),
  persistReducer: jest.fn().mockImplementation((config, reducers) => reducers),
}));
jest.mock('react-redux', () => ({
  useSelector: jest.fn().mockImplementation((func) => func(mockState)),
  useDispatch: () => jest.fn(),
  connect: jest.fn(() => (component) => component),
}));
jest.mock('../../src/js/util/useSearchQuery', () => () => ({
  term: mockTerm,
  providers: ['spotify'],
}));
jest.mock('../../src/js/components/Grid', () => ({ Grid: () => null }));
jest.mock('../../src/js/components/TrackList', () => () => null);

const Grid = () => jest.requireMock('../../src/js/components/Grid').Grid;
const TrackList = () => jest.requireMock('../../src/js/components/TrackList');

const renderLists = (search_tracks_first) => {
  const types = ['artists', 'albums', 'playlists', 'tracks'];
  mockState = {
    ui: { language: 'en', sort: {}, search_tracks_first },
    core: {
      search_results: Object.fromEntries(types.map((type) => [
        getSearchResultKey({ provider: 'spotify', term: mockTerm, type }),
        Array.from({ length: 20 }, (_, i) => ({ name: `${type} ${i + 10}`, uri: `${type}:${i}` })),
      ])),
    },
  };
  const { root } = render(<AllSearchResults />);
  return root
    .findAll(({ type }) => type === Grid() || type === TrackList())
    .map(({ props: { items, tracks } }) => {
      const results = items || tracks;
      return [results[0].name.split(' ')[0], results.length];
    });
};

describe('<AllSearchResults />', () => {
  it('shows all tracks last by default', () => {
    expect(renderLists(false)).toEqual([
      ['artists', 6], ['albums', 6], ['playlists', 6], ['tracks', 20],
    ]);
  });

  it('shows the top tracks first when enabled', () => {
    expect(renderLists(true)).toEqual([
      ['tracks', 10], ['artists', 6], ['albums', 6], ['playlists', 6],
    ]);
  });
});
