// import { Navigate, Outlet } from 'react-router-dom';
// import { useAuth } from '../context/AuthContext';
// import Sidebar from './Sidebar'; import Navbar from './Navbar'; import Notification from './Notification';
// import { useState } from 'react';
// export default function ProtectedRoute() {
//   const { user } = useAuth(); const [open, setOpen] = useState(false);
//   if (!user) return <Navigate to="/login" replace />;
//   return <div className="layout"><Sidebar open={open} close={() => setOpen(false)} />
//     <div className="main"><Navbar toggle={() => setOpen(o => !o)} /><main className="content"><Outlet /></main></div><Notification /></div>;
// }

import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Sidebar from './Sidebar'; import Navbar from './Navbar'; import Notification from './Notification';
import { useState } from 'react';
export default function ProtectedRoute() {
  const { user, ready } = useAuth(); const [open, setOpen] = useState(false);
  if (!ready) return <div className="spinner" aria-label="Loading" />;
  if (!user) return <Navigate to="/login" replace />;
  return <div className="layout"><Sidebar open={open} close={() => setOpen(false)} />
    <div className="main"><Navbar toggle={() => setOpen(o => !o)} /><main className="content"><Outlet /></main></div><Notification /></div>;
}