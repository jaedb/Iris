import { getSortSelector, makeSearchResultsSelector } from '../../src/js/util/selectors';
import { getSearchResultKey } from '../../src/js/util/helpers';

const term = 'mr snowman';
const type = 'tracks';
const stateWith = (results) => ({
  core: {
    search_results: Object.fromEntries(
      Object.entries(results).map(([provider, names]) => [
        getSearchResultKey({ provider, term, type }),
        names.map((name) => ({ name })),
      ]),
    ),
  },
});
const search = (results, providers) => (
  makeSearchResultsSelector(providers, term, type)(stateWith(results)).map(({ name }) => name)
);

describe('getSortSelector', () => {
  const stateWithSort = (sort) => ({ ui: { sort } });

  it('uses the default when no sort has been selected', () => {
    expect(getSortSelector(stateWithSort({}), 'search_results', 'name')).toEqual(['name', false]);
    expect(getSortSelector(stateWithSort({}), 'search_results', null)).toEqual([null, false]);
  });

  it('respects an explicit "as loaded" (null) selection', () => {
    const state = stateWithSort({ search_results: { field: null, reverse: false } });
    expect(getSortSelector(state, 'search_results', 'name')).toEqual([null, false]);
  });

  it('respects an explicit field selection', () => {
    const state = stateWithSort({ search_results: { field: 'name', reverse: true } });
    expect(getSortSelector(state, 'search_results', null)).toEqual(['name', true]);
  });
});

describe('makeSearchResultsSelector', () => {
  it('preserves the order returned by a single provider', () => {
    expect(search({ spotify: ['z', 'a', 'm'] }, ['spotify'])).toEqual(['z', 'a', 'm']);
  });

  it('interleaves multiple providers, preserving the order of each', () => {
    expect(search(
      { spotify: ['s1', 's2', 's3'], local: ['l1'], youtube: ['y1', 'y2'] },
      ['spotify', 'local', 'youtube'],
    )).toEqual(['s1', 'l1', 'y1', 's2', 'y2', 's3']);
  });

  it('ignores providers without results', () => {
    expect(search({ spotify: ['s1', 's2'] }, ['local', 'spotify'])).toEqual(['s1', 's2']);
    expect(search({}, [])).toEqual([]);
  });
});
