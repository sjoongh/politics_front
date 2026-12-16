import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation, useNavigate } from 'react-router';
import AppFrame from './layout/AppFrame';
import Today from './pages/Today';
import Issues from './pages/Issues';
import IssueDetail from './pages/IssueDetail';
import Members from './pages/Members';
import MemberDetail from './pages/MemberDetail';
import Search from './pages/Search';
import Skeleton from './ui/Skeleton';
import ErrorRetry from './ui/ErrorRetry';

import { legacyRedirect } from './legacyRedirect';

// 로그인·내 정보에만 필요한 MUI를 읽기 화면의 첫 번들에서 분리한다.
function AccountRoute() {
  const [Page, setPage] = React.useState(null);
  const [failed, setFailed] = React.useState(false);
  useEffect(() => {
    let active = true;
    import('./pages/Me').then(
      (module) => { if (active) setPage(() => module.default); },
      () => { if (active) setFailed(true); },
    );
    return () => { active = false; };
  }, []);
  if (failed) return <ErrorRetry message="내 정보를 불러오지 못했어요." onRetry={() => window.location.reload()} />;
  return Page ? <Page /> : <Skeleton rows={3} />;
}

function LegacyRedirects({ children }) {
  const location = useLocation();
  const navigate = useNavigate();
  const target = location.pathname === '/' ? legacyRedirect(location.search) : null;
  useEffect(() => {
    if (target) navigate(target.to, { replace: true, state: target.state });
  }, [target, navigate]);
  if (target) return null;
  return children;
}

export default function AppRouter() {
  return (
    <BrowserRouter>
      <LegacyRedirects>
        <Routes>
          <Route element={<AppFrame />}>
            <Route path="/" element={<Today />} />
            <Route path="/today/:date" element={<Today />} />
            <Route path="/issues" element={<Issues />}>
              <Route path=":id" element={<IssueDetail />} />
            </Route>
            <Route path="/members" element={<Members />}>
              <Route path=":id" element={<MemberDetail />} />
            </Route>
            <Route path="/search" element={<Search />} />
            <Route path="/me" element={<AccountRoute />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </LegacyRedirects>
    </BrowserRouter>
  );
}
