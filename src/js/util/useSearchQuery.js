import { useParams } from 'react-router';
import { useSelector } from 'react-redux';

const useSearchQuery = () => {
  const {
    term = '',
    type = 'all',
    providers: rawProviders = 'all',
  } = useParams();
  const allProviders = useSelector(
    ({ mopidy: { uri_schemes } }) => uri_schemes || []
  ).map((str) => str.replace(/:/g,''));
  const excludedProviders = useSelector(
    ({ ui: { search_excluded_providers } }) => search_excluded_providers || []
  );
  const includedProviders = allProviders.filter((str) => !excludedProviders.includes(str));
  const defaultProviders = includedProviders.length ? includedProviders : [...allProviders];
  const providers = rawProviders == 'all'
                    ? defaultProviders
                    : rawProviders.split(',').filter((str) => allProviders.indexOf(str) > -1);
  const providersString = providers.join(',');

  return {
    term,
    type,
    providers,
    allProviders,
    excludedProviders,
    providersString,
  }
};

export default useSearchQuery;
