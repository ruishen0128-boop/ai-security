
import React, { useState, useEffect, createContext, useContext, ReactNode } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Layout as AntLayout,
  Menu,
  Avatar,
  Typography,
  theme,
  Dropdown,
  Divider,
  Tooltip,
  Modal,
} from 'antd';
import {
  SettingOutlined,
  MonitorOutlined,
  UserOutlined,
  ThunderboltOutlined,
  GlobalOutlined,
  AppstoreOutlined,
  DatabaseOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  SafetyCertificateOutlined,
  CloseCircleOutlined,
} from '@ant-design/icons';

const { Sider, Header, Content } = AntLayout;
const { Text } = Typography;

const HeaderContext = createContext<{
  headerOverride: ReactNode | null;
  setHeaderOverride: (node: ReactNode | null) => void;
  headerExtra: ReactNode | null;
  setHeaderExtra: (node: ReactNode | null) => void;
}>({ headerOverride: null, setHeaderOverride: () => {}, headerExtra: null, setHeaderExtra: () => {} });

export const useHeaderOverride = () => useContext(HeaderContext);

const menuItems = [
  {
    key: '/tasks',
    icon: <MonitorOutlined />,
    label: '任务中心',
  },
  {
    key: '/config',
    icon: <SettingOutlined />,
    label: '配置管理',
    children: [
      {
        key: '/config/app',
        icon: <GlobalOutlined />,
        label: '应用管理',
      },
      {
        key: '/config/model',
        icon: <AppstoreOutlined />,
        label: '模型管理',
      },
      {
        key: '/config/corpus',
        icon: <DatabaseOutlined />,
        label: '语料管理',
      },
    ],
  },
  {
    key: '/settings',
    icon: <SafetyCertificateOutlined />,
    label: '授权管理',
  },
];

const getPageTitle = (pathname: string): string => {
  const map: Record<string, string> = {
    '/tasks': '任务中心',
    '/config/app': '应用管理',
    '/config/model': '模型管理',
    '/config/corpus': '语料管理',
    '/settings': '授权管理',
  };
  return map[pathname] || '任务中心';
};

const SIDER_WIDTH = 220;
const SIDER_COLLAPSED_WIDTH = 64;

/** License 到期时间（演示：设为过去时间可立即触发到期弹窗） */
const LICENSE_EXPIRE_TIME = new Date('2026-03-24T18:00:00');

/** 格式化为 YYYY-MM-DD HH:MM */
const formatExpireTime = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;

const Layout: React.FC<{ children: React.ReactNode; onLogout: () => void }> = ({ children, onLogout }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [headerOverride, setHeaderOverride] = useState<ReactNode | null>(null);
  const [headerExtra, setHeaderExtra] = useState<ReactNode | null>(null);
  const [collapsed, setCollapsed] = useState(false);
  const { token } = theme.useToken();

  const openKeys = ['/config'];

  // ── License 到期检测 ──────────────────────────────────────
  const [licenseExpired, setLicenseExpired] = useState(false);
  const [expiredConfirmed, setExpiredConfirmed] = useState(false);

  useEffect(() => {
    const CHECK_INTERVAL = 30 * 1000; // 每 30 秒检测一次（生产建议 60s）
    const check = () => {
      if (new Date() >= LICENSE_EXPIRE_TIME) {
        setLicenseExpired(true);
      }
    };
    check(); // 立即检测一次
    const timer = setInterval(check, CHECK_INTERVAL);
    return () => clearInterval(timer);
  }, []);

  // License 到期后，待用户点击「确认」再退出
  const handleExpiredConfirm = () => {
    setExpiredConfirmed(true);
    onLogout();
  };
  // ─────────────────────────────────────────────────────────

  // 模拟执行中的任务数量（演示：2 个任务执行中）
  const runningTaskCount = 2;

  const handleLogout = () => {
    if (runningTaskCount > 0) {
      Modal.confirm({
        title: '确认退出',
        content: (
          <div style={{ lineHeight: 1.8 }}>
            当前有 <strong>{runningTaskCount} 个</strong>评估任务正在执行。退出后任务将在后台继续执行直至完成。如需提前终止，请在任务中心手动结束进程。
          </div>
        ),
        okText: '继续退出',
        cancelText: '取消',
        centered: true,
        onOk: onLogout,
      });
    } else {
      onLogout();
    }
  };

  const userMenuItems = [
    { key: 'logout', label: '退出登录', onClick: handleLogout },
  ];

  const siderWidth = collapsed ? SIDER_COLLAPSED_WIDTH : SIDER_WIDTH;

  return (
    <AntLayout style={{ minHeight: '100vh' }}>

      {/* ── License 到期弹窗（不可关闭） ── */}
      <Modal
        open={licenseExpired && !expiredConfirmed}
        closable={false}
        maskClosable={false}
        keyboard={false}
        centered
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <CloseCircleOutlined style={{ color: '#dc2626', fontSize: 18 }} />
            <span>License 已到期</span>
          </div>
        }
        footer={
          <div style={{ textAlign: 'right' }}>
            <button
              onClick={handleExpiredConfirm}
              style={{
                padding: '6px 20px', borderRadius: 8, border: 'none',
                background: '#6366f1', color: '#fff', fontSize: 14,
                fontWeight: 600, cursor: 'pointer',
              }}
            >
              确认
            </button>
          </div>
        }
      >
        <div style={{ lineHeight: 1.9, color: '#374151', padding: '4px 0' }}>
          当前 License 已于 <strong>{formatExpireTime(LICENSE_EXPIRE_TIME)}</strong> 到期。
          工作界面即将关闭，返回工具启动屏。
          <br />
          正在执行的评估任务将在后台继续运行直至完成。
        </div>
      </Modal>
      {/* ── Sidebar ─────────────────────────────────────────── */}
      <Sider
        trigger={null}
        collapsible
        collapsed={collapsed}
        width={SIDER_WIDTH}
        collapsedWidth={SIDER_COLLAPSED_WIDTH}
        style={{
          background: token.colorBgContainer,
          borderRight: `1px solid ${token.colorBorderSecondary}`,
          height: '100vh',
          position: 'fixed',
          left: 0,
          top: 0,
          bottom: 0,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        {/* Inner flex column to fill full height */}
        <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>

          {/* Logo */}
          <div style={{
            height: 64,
            display: 'flex',
            alignItems: 'center',
            padding: collapsed ? '0 14px' : '0 20px',
            gap: 10,
            borderBottom: `1px solid ${token.colorBorderSecondary}`,
            flexShrink: 0,
          }}>
            <div style={{
              width: 36,
              height: 36,
              borderRadius: 10,
              background: 'linear-gradient(135deg, #6366f1 0%, #a855f7 50%, #ec4899 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}>
              <ThunderboltOutlined style={{ color: '#fff', fontSize: 18 }} />
            </div>
            {!collapsed && (
              <Text strong style={{ fontSize: 14, whiteSpace: 'nowrap' }}>
                AI安全评估工具
              </Text>
            )}
          </div>

          {/* Navigation Menu — takes remaining space */}
          <div style={{ flex: 1, overflowY: 'auto', overflowX: 'hidden' }}>
            <Menu
              mode="inline"
              selectedKeys={[location.pathname]}
              defaultOpenKeys={openKeys}
              items={menuItems}
              onClick={({ key }) => navigate(key)}
              style={{ border: 'none', marginTop: 8 }}
            />
          </div>

          {/* ── Bottom Section ─────────────────────────────── */}
          <div style={{ flexShrink: 0 }}>
            <Divider style={{ margin: 0 }} />

            {/* User */}
            <div style={{
              padding: collapsed ? '12px 0' : '12px 12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: collapsed ? 'center' : 'flex-start',
              gap: 8,
            }}>
              <Dropdown menu={{ items: userMenuItems }} placement="topRight">
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  cursor: 'pointer',
                  borderRadius: 8,
                  padding: '4px 6px',
                  transition: 'background 0.2s',
                  flex: collapsed ? 'unset' : 1,
                  minWidth: 0,
                }}
                  onMouseEnter={e => (e.currentTarget.style.background = token.colorFillTertiary)}
                  onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                >
                  <Avatar
                    icon={<UserOutlined />}
                    size={32}
                    style={{ backgroundColor: token.colorPrimaryBg, color: token.colorPrimary, flexShrink: 0 }}
                  />
                  {!collapsed && (
                    <div style={{ minWidth: 0, overflow: 'hidden' }}>
                      <div style={{ fontSize: 13, fontWeight: 500, lineHeight: '18px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        Admin User
                      </div>
                      <div style={{ fontSize: 11, color: token.colorTextTertiary, lineHeight: '16px' }}>
                        超级管理员
                      </div>
                    </div>
                  )}
                </div>
              </Dropdown>
            </div>

            {/* Collapse toggle */}
            <Divider style={{ margin: 0 }} />
            <Tooltip color="#fff" overlayInnerStyle={{ color: 'rgba(0,0,0,0.88)' }}title={collapsed ? '展开菜单' : ''} placement="right">
              <div
                onClick={() => setCollapsed(!collapsed)}
                style={{
                  height: 40,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: collapsed ? 'center' : 'flex-end',
                  padding: collapsed ? 0 : '0 16px',
                  cursor: 'pointer',
                  color: token.colorTextQuaternary,
                  fontSize: 14,
                  gap: 6,
                  transition: 'color 0.2s, background 0.2s',
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.color = token.colorTextSecondary;
                  e.currentTarget.style.background = token.colorFillTertiary;
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.color = token.colorTextQuaternary;
                  e.currentTarget.style.background = 'transparent';
                }}
              >
                {collapsed
                  ? <MenuUnfoldOutlined />
                  : <><Text style={{ fontSize: 12, color: 'inherit' }}>收起</Text><MenuFoldOutlined /></>
                }
              </div>
            </Tooltip>
          </div>

        </div>
      </Sider>

      {/* ── Main Area ───────────────────────────────────────── */}
      <AntLayout style={{ marginLeft: siderWidth, transition: 'margin-left 0.2s' }}>
        <Header style={{
          background: token.colorBgContainer,
          borderBottom: `1px solid ${token.colorBorderSecondary}`,
          padding: '0 24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          position: 'sticky',
          top: 0,
          zIndex: 100,
        }}>
          {headerOverride || (
            <>
              <Text strong style={{ fontSize: 16 }}>
                {getPageTitle(location.pathname)}
              </Text>
              {headerExtra && <div>{headerExtra}</div>}
            </>
          )}
        </Header>

        <Content style={{ padding: 8, overflow: 'hidden', height: 'calc(100vh - 64px)' }}>
          <HeaderContext.Provider value={{ headerOverride, setHeaderOverride, headerExtra, setHeaderExtra }}>
            {children}
          </HeaderContext.Provider>
        </Content>
      </AntLayout>
    </AntLayout>
  );
};

export default Layout;
