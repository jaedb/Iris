import React from 'react';
import { act } from 'react-test-renderer';
import { render } from '../test-wrapper';
import Search from '../../src/js/views/Search';
import useSearchQuery from '../../src/js/util/useSearchQuery';

let mockState;
let mockParams;
const mockDispatch = jest.fn();
const mockNavigate = jest.fn();

jest.mock('redux-persist', () => ({
  ...jest.requireActual('redux-persist'),
  persistReducer: jest.fn().mockImplementation((config, reducers) => reducers),
}));
jest.mock('react-redux', () => ({
  useSelector: jest.fn().mockImplementation((func) => func(mockState)),
  useDispatch: () => mockDispatch,
  connect: jest.fn(() => (component) => component),
}));
jest.mock('react-router', () => ({
  ...jest.requireActual('react-router'),
  useParams: () => mockParams,
}));
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
}));
jest.mock('../../src/js/components/Header', () => ({ options }) => options);
jest.mock('../../src/js/components/Fields/SearchForm', () => () => null);
jest.mock('../../src/js/components/Fields/DropdownField', () => () => null);
jest.mock('../../src/js/components/SearchResults', () => ({
  SearchResults: () => null,
  AllSearchResults: () => null,
}));

const setup = ({ excluded, params = {} } = {}) => {
  mockParams = params;
  mockState = {
    ui: { language: 'en', sort: {}, search_excluded_providers: excluded },
    mopidy: { uri_schemes: ['file:', 'spotify:', 'tunein:'] },
  };
};
const getProviders = () => {
  let result;
  const Probe = () => {
    result = useSearchQuery().providers;
    return null;
  };
  render(<Probe />);
  return result;
};
const selectProviders = (providers) => {
  const { root } = render(<Search />);
  const DropdownField = jest.requireMock('../../src/js/components/Fields/DropdownField');
  const field = root.findAllByType(DropdownField).find(({ props }) => props.icon === 'cloud');
  mockDispatch.mockClear();
  act(() => field.props.handleChange(providers));
  return mockDispatch.mock.calls
    .map(([action]) => action)
    .find(({ data }) => data && 'search_excluded_providers' in data)
    ?.data.search_excluded_providers;
};

beforeEach(() => {
  global.$ = () => ({ find: () => ({ trigger: () => {} }) });
});

describe('search sources', () => {
  it('uses all sources by default', () => {
    setup();
    expect(getProviders()).toEqual(['file', 'spotify', 'tunein']);
  });

  it('omits excluded sources', () => {
    setup({ excluded: ['file', 'tunein'] });
    expect(getProviders()).toEqual(['spotify']);
  });

  it('uses all sources when every source is excluded', () => {
    setup({ excluded: ['file', 'spotify', 'tunein'] });
    expect(getProviders()).toEqual(['file', 'spotify', 'tunein']);
  });

  it('prefers sources in the URL over excluded sources', () => {
    setup({ excluded: ['tunein'], params: { providers: 'tunein' } });
    expect(getProviders()).toEqual(['tunein']);
  });

  it('remembers which sources have been deselected', () => {
    setup();
    expect(selectProviders(['spotify'])).toEqual(['file', 'tunein']);
  });

  it('keeps excluded sources that are currently unavailable', () => {
    setup({ excluded: ['youtube', 'file'] });
    expect(selectProviders(['file', 'spotify'])).toEqual(['youtube', 'tunein']);
  });
});
