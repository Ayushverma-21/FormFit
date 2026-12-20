import { Provider } from 'react-redux';
import { MemoryRouter, useNavigate } from 'react-router-dom';
import { render, cleanup, fireEvent } from '@testing-library/react';
import store from '../src/store';
import '../src/utils/i18n';
import FoundationRoutes from '../src/routes/FoundationRoutes';
import ToastContainer from '../src/components/common/ToastContainer';

let navigate;
function RouteDriver() {
  navigate = useNavigate();
  return null;
}
export const goTo = path => navigate(path);

export function mount(path) {
  return render(<Provider store={store}><MemoryRouter initialEntries={[path]}>
    <RouteDriver /><FoundationRoutes /><ToastContainer />
  </MemoryRouter></Provider>);
}
export { cleanup, fireEvent };
