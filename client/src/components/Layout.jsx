import React from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';

export default function Layout() {
  return (
    <div className="page-wrap">
      <div className="ellipse-1" />
      <div className="ellipse-2" />
      <div className="ellipse-3" />
      <Navbar />
      <Outlet />
    </div>
  );
}
