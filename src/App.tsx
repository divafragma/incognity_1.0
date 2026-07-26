/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import LoginPortal from './components/LoginPortal';
import StudentPortal from './components/StudentPortal';
import TeacherPortal from './components/TeacherPortal';
import BlueprintInspector from './components/BlueprintInspector';

export default function App() {
  const [loginData, setLoginData] = useState<any | null>(null);

  const handleLoginSuccess = (data: any) => {
    setLoginData(data);
  };

  const handleLogout = () => {
    setLoginData(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      {!loginData ? (
        <LoginPortal onLoginSuccess={handleLoginSuccess} />
      ) : loginData.user.role === 'student' ? (
        <StudentPortal loginData={loginData} onLogout={handleLogout} />
      ) : (
        <TeacherPortal loginData={loginData} onLogout={handleLogout} />
      )}
      
      {/* Global Database and Flutter UI Blueprint Spec Drawer */}
      <BlueprintInspector />
    </div>
  );
}
