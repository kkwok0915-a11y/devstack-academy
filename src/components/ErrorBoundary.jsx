import { Component } from 'react';
import { Page, PageTitle } from './Shell.jsx';

// Shows a message instead of a blank page when a page fails while it is being drawn.
// Catching these errors is one of the few things that still needs a class component.
export default class ErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <Page narrow>
        <PageTitle>This page stopped working</PageTitle>
        <p className="mt-3 text-lg">Your progress is safe. Reload the page, or go back to the map.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button type="button" onClick={() => window.location.reload()} className="btn btn-main">
            Reload
          </button>
          <a href="#" className="btn btn-quiet">
            Go to the map
          </a>
        </div>
      </Page>
    );
  }
}
