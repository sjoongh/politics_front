import React, { useState } from 'react';
import { ThemeProvider } from '@mui/material/styles';
import { makeTheme } from '../theme/muiTheme';
import { useThemeMode } from '../theme/ThemeContext';
import { useNavigate } from 'react-router';
import LoginForm from '../components/LoginForm';
import AboutModal from '../components/AboutModal';
import MyPage from '../components/MyPage';
import ForYouFeed from '../components/ForYouFeed';
import { useAppContext } from '../components/AppContext';
import { useForYou } from '../hooks/useNewsHooks';
import { useReader } from '../layout/AppFrame';

export default function Me() {
  const { resolved } = useThemeMode();
  const theme = React.useMemo(() => makeTheme(resolved), [resolved]);
  return <ThemeProvider theme={theme}><Account /></ThemeProvider>;
}

function Account() {
  const { user, logout } = useAppContext();
  const navigate = useNavigate();
  const forYou = useForYou(!!user);
  const { openArticle } = useReader();
  const [aboutOpen, setAboutOpen] = useState(false);
  const about = (
    <div style={{ padding: '24px 0' }}>
      <button type="button" className="btn btn--outline btn--sm" onClick={() => setAboutOpen(true)}>이용안내 · 출처 · 정정</button>
      {aboutOpen && <AboutModal onClose={() => setAboutOpen(false)} />}
    </div>
  );
  if (!user) return <div className="me"><LoginForm inline onSuccess={() => navigate('/me', { replace: true })} />{about}</div>;
  return (
    <div className="me">
      <section>
        <h2 className="section-title">맞춤 이슈·기사</h2>
        <ForYouFeed result={forYou.result} loading={forYou.loading} onDetailClick={(type, content) => openArticle(content, [])} onGoSettings={null} />
      </section>
      <MyPage user={user} />
      <div style={{ padding: '24px 0' }}>
        <button type="button" className="btn btn--outline" onClick={() => { logout(); navigate('/', { replace: true }); }}>로그아웃</button>
      </div>
      {about}
    </div>
  );
}
