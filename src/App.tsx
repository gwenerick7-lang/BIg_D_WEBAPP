import React from 'react';
import { StoreProvider, useStore } from './context/StoreContext';
import { AuthPortal } from './components/auth/AuthPortal';
import { CustomerShell } from './components/customer/CustomerShell';
import { StaffPortal } from './components/staff/StaffPortal';
import { AdminShell } from './components/admin/AdminShell';
import { CalculatorModal } from './components/shared/CalculatorModal';
import { ChatOverlay } from './components/shared/ChatOverlay';
import { FloatingControls } from './components/shared/FloatingControls';
import { MenuBoardsModal } from './components/MenuBoardsModal';
import { ToastContainer } from './components/ToastContainer';

const PortalRouter: React.FC = () => {
  const { portal, menuBoardsOpen, setMenuBoardsOpen } = useStore();

  return (
    <>
      {portal === 'auth' && (
        <>
          <AuthPortal />
          <FloatingControls />
        </>
      )}
      {portal === 'customer' && <CustomerShell />}
      {portal === 'staff' && <StaffPortal />}
      {portal === 'admin' && <AdminShell />}

      <CalculatorModal />
      <ChatOverlay />
      <MenuBoardsModal isOpen={menuBoardsOpen} onClose={() => setMenuBoardsOpen(false)} />
      <ToastContainer />
    </>
  );
};

export function App() {
  return (
    <StoreProvider>
      <PortalRouter />
    </StoreProvider>
  );
}

export default App;
