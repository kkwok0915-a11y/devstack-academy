import { Page, PageTitle } from '../components/Shell.jsx';

export default function Missing() {
  return (
    <Page narrow>
      <PageTitle>There is no page at this address</PageTitle>
      <p className="mt-3 text-lg">The link may be old or have a typing mistake in it.</p>
      <a href="#" className="btn btn-main mt-6">
        Go to the map
      </a>
    </Page>
  );
}
