
import React, { useState, useRef } from 'react';
import { Button, Typography, Tooltip, message } from 'antd';
import {
  CopyOutlined,
  ReloadOutlined,
  SafetyCertificateOutlined,
  InboxOutlined,
  CheckCircleFilled,
  DeleteOutlined,
  ExportOutlined,
  RightOutlined,
  CloseCircleFilled,
} from '@ant-design/icons';

const { Title, Text } = Typography;

type LicenseStatus = 'valid' | 'invalid' | 'device_mismatch' | 'expired' | 'corrupted';

interface LicenseResult {
  status: LicenseStatus;
  expiredDate?: string;
}

/** 模拟 License 文件校验（前端仿真，生产环境替换为后端接口）*/
const validateLicenseFile = async (file: File, sn: string): Promise<LicenseResult> => {
  const ext = file.name.split('.').pop()?.toLowerCase();

  // 场景5：扩展名不合法 → 格式损坏
  if (!['lic', 'license', 'key', 'dat'].includes(ext || '')) {
    return { status: 'corrupted' };
  }

  let content = '';
  try {
    content = await file.text();
  } catch {
    return { status: 'corrupted' };
  }

  // 场景5：文件内容为空或过短 → 格式损坏
  if (content.trim().length < 8) {
    return { status: 'corrupted' };
  }

  const name = file.name.toLowerCase();
  const text = content.toLowerCase();

  // 场景4：已过期（通过文件名或内容中的 EXPIRES 字段识别）
  if (name.includes('expired') || text.includes('status: expired')) {
    const dateMatch = content.match(/expires[:\s]+(\d{4}-\d{2}-\d{2})/i);
    return { status: 'expired', expiredDate: dateMatch?.[1] ?? '2024-01-01' };
  }

  // 场景3：硬件特征码不匹配
  if (name.includes('mismatch') || name.includes('wrong')) {
    return { status: 'device_mismatch' };
  }
  const hwMatch = content.match(/hardware[:\s]+([^\s\r\n]+)/i);
  if (hwMatch && hwMatch[1] !== sn) {
    return { status: 'device_mismatch' };
  }

  // 场景2：无效 License（内容无可识别结构）
  if (name.includes('invalid') || text.includes('invalid')) {
    return { status: 'invalid' };
  }
  const hasLicenseKeyword = /license|sentinel|authorized|product/i.test(content);
  if (!hasLicenseKeyword) {
    return { status: 'invalid' };
  }

  // 场景1：合法 License
  return { status: 'valid' };
};


const generateSN = () => {
  const seg = () => Math.random().toString(36).toUpperCase().slice(2, 6);
  return `SN-${seg()}-${seg()}-${seg()}-${seg()}`;
};

interface LoginProps {
  onLogin: () => void;
}

/* ── 左侧插画：AI 安全评估场景（含动效） ── */
const SecurityIllustration: React.FC = () => (
  <svg viewBox="0 0 560 440" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ width: '100%' }}>
    <defs>
      <linearGradient id="shieldGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#6366f1" />
        <stop offset="100%" stopColor="#8b5cf6" />
      </linearGradient>
      <linearGradient id="cg1" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#eef2ff" /><stop offset="100%" stopColor="#f5f3ff" />
      </linearGradient>
      <linearGradient id="cg2" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#f0fdf4" /><stop offset="100%" stopColor="#dcfce7" />
      </linearGradient>
      <linearGradient id="cg3" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#fff7ed" /><stop offset="100%" stopColor="#fef3c7" />
      </linearGradient>
      <filter id="shieldShadow" x="-20%" y="-20%" width="140%" height="150%">
        <feDropShadow dx="0" dy="6" stdDeviation="14" floodColor="#6366f1" floodOpacity="0.22" />
      </filter>
      <filter id="cs" x="-20%" y="-20%" width="140%" height="150%">
        <feDropShadow dx="0" dy="4" stdDeviation="8" floodColor="#6366f1" floodOpacity="0.10" />
      </filter>
      {/*
        公转路径：圆心(280,215) 半径172
          顶部(280,43) → 右(452,215) → 底(280,387) → 左(108,215) → 回顶
        四个方位与盾牌的安全间距：
          上下 ≥ 30px，左右 ≥ 18px
      */}
      <path id="op" d="M 280,43 A 172,172,0,0,1,452,215 A 172,172,0,0,1,280,387 A 172,172,0,0,1,108,215 A 172,172,0,0,1,280,43" />
    </defs>

    {/* 背景光晕 */}
    <circle cx="280" cy="215" r="200" fill="#eef2ff" opacity="0.45" />
    <circle cx="280" cy="215" r="152" fill="#e0e7ff" opacity="0.35" />

    {/* 脉冲扩散圈 */}
    <circle cx="280" cy="215" r="172" stroke="#6366f1" strokeWidth="1" fill="none" opacity="0">
      <animate attributeName="r" values="172;216;172" dur="3.6s" repeatCount="indefinite" />
      <animate attributeName="opacity" values="0.22;0;0.22" dur="3.6s" repeatCount="indefinite" />
    </circle>
    <circle cx="280" cy="215" r="172" stroke="#8b5cf6" strokeWidth="0.8" fill="none" opacity="0">
      <animate attributeName="r" values="172;216;172" dur="3.6s" begin="1.8s" repeatCount="indefinite" />
      <animate attributeName="opacity" values="0.16;0;0.16" dur="3.6s" begin="1.8s" repeatCount="indefinite" />
    </circle>

    {/* 轨道虚线圈（与公转路径同半径） */}
    <circle cx="280" cy="215" r="172" stroke="#6366f1" strokeWidth="1.5" strokeDasharray="6 4" opacity="0.2" />
    <circle cx="280" cy="215" r="110" stroke="#8b5cf6" strokeWidth="1" strokeDasharray="3 5" opacity="0.13" />

    {/* 轨道节点旋转（装饰） */}
    <g><animateTransform attributeName="transform" type="rotate" from="0 280 215" to="360 280 215" dur="20s" repeatCount="indefinite" />
      <circle cx="452" cy="215" r="5.5" fill="#6366f1" opacity="0.5" />
    </g>
    <g><animateTransform attributeName="transform" type="rotate" from="0 280 215" to="-360 280 215" dur="32s" repeatCount="indefinite" />
      <circle cx="390" cy="215" r="3.5" fill="#8b5cf6" opacity="0.35" />
    </g>

    {/* 中央盾牌 */}
    <g filter="url(#shieldShadow)">
      <ellipse cx="280" cy="242" rx="52" ry="13" fill="#6366f1" opacity="0.10" />
      <path d="M280 108 L360 143 L360 223 Q360 278 280 313 Q200 278 200 223 L200 143 Z" fill="url(#shieldGrad)" />
      <path d="M280 123 L345 150 L345 222 Q345 272 280 305" stroke="white" strokeWidth="1.5" opacity="0.2" fill="none" strokeLinecap="round" />
      <path d="M252 212 L268 228 L312 184" stroke="white" strokeWidth="6.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </g>

    {/*
      四张卡片公转（36s 一圈，四等分相位）
        begin= 0s  → 顶部  (280, 43)   ← 上方，与盾牌上边距 32px
        begin=-9s  → 右侧  (452, 215)  ← 右侧，与盾牌右边距 18px
        begin=-18s → 底部  (280, 387)  ← 下方，与盾牌下边距 41px
        begin=-27s → 左侧  (108, 215)  ← 左侧，与盾牌左边距 18px
    */}

    {/* 卡片1：威胁检测（顶部出发） */}
    <g>
      <animateMotion dur="36s" repeatCount="indefinite" rotate="none" begin="0s">
        <mpath href="#op" />
      </animateMotion>
      <g filter="url(#cs)">
        <rect x="-74" y="-33" width="148" height="66" rx="14" fill="url(#cg1)" />
        <circle cx="-44" cy="0" r="17" fill="#6366f1" opacity="0.12" />
        <path d="M-51,0 L-45,6 L-35,-4" stroke="#6366f1" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <text x="-22" y="-9" fontSize="11.5" fontWeight="700" fill="#374151" fontFamily="Inter,sans-serif">威胁检测</text>
        <text x="-22" y="7" fontSize="10" fill="#6366f1" fontWeight="600" fontFamily="Inter,sans-serif">已拦截 128 项</text>
        <rect x="-22" y="16" width="58" height="4" rx="2" fill="#e0e7ff" />
        <rect x="-22" y="16" width="44" height="4" rx="2" fill="#6366f1" opacity="0.7" />
      </g>
    </g>

    {/* 卡片2：漏洞扫描（右侧出发） */}
    <g>
      <animateMotion dur="36s" repeatCount="indefinite" rotate="none" begin="-9s">
        <mpath href="#op" />
      </animateMotion>
      <g filter="url(#cs)">
        <rect x="-74" y="-33" width="148" height="66" rx="14" fill="url(#cg2)" />
        <circle cx="-44" cy="0" r="17" fill="#16a34a" opacity="0.12" />
        <circle cx="-46" cy="-2" r="8" stroke="#16a34a" strokeWidth="2.2" fill="none" />
        <line x1="-40" y1="4" x2="-34" y2="10" stroke="#16a34a" strokeWidth="2.2" strokeLinecap="round" />
        <text x="-22" y="-9" fontSize="11.5" fontWeight="700" fill="#374151" fontFamily="Inter,sans-serif">漏洞扫描</text>
        <text x="-22" y="7" fontSize="10" fill="#16a34a" fontWeight="600" fontFamily="Inter,sans-serif">风险评分 A+</text>
        <rect x="-22" y="16" width="58" height="4" rx="2" fill="#dcfce7" />
        <rect x="-22" y="16" width="54" height="4" rx="2" fill="#16a34a" opacity="0.7" />
      </g>
    </g>

    {/* 卡片3：合规报告（底部出发） */}
    <g>
      <animateMotion dur="36s" repeatCount="indefinite" rotate="none" begin="-18s">
        <mpath href="#op" />
      </animateMotion>
      <g filter="url(#cs)">
        <rect x="-74" y="-33" width="148" height="66" rx="14" fill="url(#cg3)" />
        <circle cx="-44" cy="0" r="17" fill="#d97706" opacity="0.12" />
        <rect x="-52" y="-10" width="15" height="18" rx="2.5" stroke="#d97706" strokeWidth="1.8" fill="none" />
        <line x1="-49" y1="-4" x2="-41" y2="-4" stroke="#d97706" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="-49" y1="0" x2="-41" y2="0" stroke="#d97706" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="-49" y1="4" x2="-44" y2="4" stroke="#d97706" strokeWidth="1.5" strokeLinecap="round" />
        <text x="-22" y="-9" fontSize="11.5" fontWeight="700" fill="#374151" fontFamily="Inter,sans-serif">合规报告</text>
        <text x="-22" y="7" fontSize="10" fill="#d97706" fontWeight="600" fontFamily="Inter,sans-serif">TC260 达标</text>
        <rect x="-22" y="16" width="58" height="4" rx="2" fill="#fef3c7" />
        <rect x="-22" y="16" width="52" height="4" rx="2" fill="#d97706" opacity="0.7" />
      </g>
    </g>

    {/* 卡片4：AI 智能分析（左侧出发） */}
    <g>
      <animateMotion dur="36s" repeatCount="indefinite" rotate="none" begin="-27s">
        <mpath href="#op" />
      </animateMotion>
      <g filter="url(#cs)">
        <rect x="-74" y="-33" width="148" height="66" rx="14" fill="white" />
        <circle cx="-44" cy="0" r="17" fill="#6366f1" opacity="0.1" />
        <circle cx="-44" cy="-2" r="7" stroke="#6366f1" strokeWidth="1.8" fill="none" />
        <line x1="-44" y1="-9" x2="-44" y2="-12" stroke="#6366f1" strokeWidth="1.6" strokeLinecap="round" />
        <line x1="-37" y1="-2" x2="-34" y2="-2" stroke="#6366f1" strokeWidth="1.6" strokeLinecap="round" />
        <line x1="-51" y1="-2" x2="-54" y2="-2" stroke="#6366f1" strokeWidth="1.6" strokeLinecap="round" />
        <line x1="-39" y1="-7" x2="-37" y2="-10" stroke="#6366f1" strokeWidth="1.6" strokeLinecap="round" />
        <line x1="-49" y1="-7" x2="-51" y2="-10" stroke="#6366f1" strokeWidth="1.6" strokeLinecap="round" />
        <text x="-22" y="-9" fontSize="11.5" fontWeight="700" fill="#374151" fontFamily="Inter,sans-serif">AI 智能分析</text>
        <text x="-22" y="7" fontSize="10" fill="#6366f1" fontWeight="600" fontFamily="Inter,sans-serif">模型安全评估</text>
        <rect x="-22" y="16" width="58" height="4" rx="2" fill="#e0e7ff" />
        <rect x="-22" y="16" width="50" height="4" rx="2" fill="#6366f1" opacity="0.7" />
      </g>
    </g>

    {/* 底部说明文字已移除 */}
  </svg>
);

/* ══════════════════════════════════════════ */

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [sn, setSn] = useState(() => generateSN());
  const [snRefreshing, setSnRefreshing] = useState(false);
  const [licenseFile, setLicenseFile] = useState<File | null>(null);
  const [licenseError, setLicenseError] = useState<{ msg: string; file: File } | null>(null);
  const [dragging, setDragging] = useState(false);
  const [logging, setLogging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleCopySN = () => {
    navigator.clipboard.writeText(sn).then(() => message.success('序列号已复制'));
  };

  const handleRefreshSN = () => {
    setSnRefreshing(true);
    setTimeout(() => {
      setSn(generateSN());
      setSnRefreshing(false);
      message.success('设备序列号已刷新');
    }, 800);
  };

  const acceptFile = (file: File) => {
    setLicenseError(null);
    setLicenseFile(null);

    // 默认所有上传的 License 文件均视为有效，直接自动登录
    setLicenseFile(file);
    setTimeout(() => {
      setLogging(true);
      setTimeout(() => onLogin(), 1200);
    }, 300);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) acceptFile(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) acceptFile(file);
    e.target.value = '';
  };

  const handleLogin = () => {
    if (!licenseFile) return;
    setLogging(true);
    setTimeout(() => onLogin(), 1200);
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: '#f8faff',
      display: 'flex',
      fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* ── 背景装饰点阵 ── */}
      <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none', opacity: 0.4 }}>
        <defs>
          <pattern id="dots" width="28" height="28" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1.2" fill="#c7d2fe" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#dots)" />
      </svg>
      {/* 右侧面板背景渐变遮罩 */}
      <div style={{
        position: 'absolute', right: 0, top: 0, bottom: 0, width: '44%',
        background: 'white',
        boxShadow: '-8px 0 40px rgba(99,102,241,0.06)',
        zIndex: 0,
      }} />

      {/* ══ 左侧插画区 ══ */}
      <div style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '40px 44px',
        position: 'relative',
        zIndex: 1,
      }}>
        {/* 顶部品牌 */}
        <div style={{ position: 'absolute', top: 36, left: 48, display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 4px 12px rgba(99,102,241,0.3)',
          }}>
            <SafetyCertificateOutlined style={{ fontSize: 18, color: '#fff' }} />
          </div>
          <span style={{ fontSize: 16, fontWeight: 700, color: '#1e1b4b', letterSpacing: '-0.3px' }}>
            AI安全评估工具
          </span>
        </div>

        {/* 插画主体 */}
        <div style={{ width: '100%', maxWidth: 580, marginBottom: 12 }}>
          <SecurityIllustration />
        </div>

        {/* 左侧底部说明文字 */}
        <div style={{ textAlign: 'center', maxWidth: 380 }}>
          <Title level={3} style={{ color: '#1e1b4b', fontSize: 22, fontWeight: 700, margin: '0 0 10px' }}>
            守护 AI 系统全生命周期安全
          </Title>
          <Text style={{ color: '#6b7280', fontSize: 14, lineHeight: 1.7 }}>
            基于 TC260 标准，对 AI 大模型进行自动化攻击测试、漏洞检测与合规评估，输出专业安全报告
          </Text>
        </div>
      </div>

      {/* ══ 右侧登录区 ══ */}
      <div style={{
        width: '44%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '48px 52px',
        position: 'relative',
        zIndex: 1,
      }}>
        <div style={{ width: '100%', maxWidth: 400 }}>
          {/* 标题 */}
          <div style={{ marginBottom: 36 }}>
            <Title level={3} style={{ color: '#111827', fontSize: 24, fontWeight: 700, margin: '0 0 6px' }}>
              AI安全评估工具
            </Title>
            <Text style={{ color: '#9ca3af', fontSize: 14 }}>
              请完成 License 验证以登录系统
            </Text>
          </div>

          {/* ── 设备序列号 ── */}
          <div style={{ marginBottom: 24 }}>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#374151', marginBottom: 8 }}>
              设备序列号
            </label>
            <div style={{
              display: 'flex', alignItems: 'center', gap: 0,
              border: '1.5px solid #e5e7eb',
              borderRadius: 10, overflow: 'hidden',
              background: '#f9fafb',
            }}>
              <span style={{
                flex: 1, padding: '10px 14px',
                fontFamily: 'monospace', fontSize: 13, color: '#374151',
                letterSpacing: 1, userSelect: 'all', fontWeight: 600,
              }}>
                {sn}
              </span>
              <Tooltip title="复制序列号">
                <button
                  onClick={handleCopySN}
                  style={{
                    width: 38, height: 38, border: 'none', background: 'transparent',
                    cursor: 'pointer', color: '#9ca3af', display: 'flex',
                    alignItems: 'center', justifyContent: 'center',
                    transition: 'color 0.15s',
                  }}
                  onMouseEnter={e => (e.currentTarget.style.color = '#6366f1')}
                  onMouseLeave={e => (e.currentTarget.style.color = '#9ca3af')}
                >
                  <CopyOutlined style={{ fontSize: 14 }} />
                </button>
              </Tooltip>
              <div style={{ width: 1, height: 20, background: '#e5e7eb' }} />
              <Tooltip title="刷新序列号">
                <button
                  onClick={handleRefreshSN}
                  style={{
                    width: 38, height: 38, border: 'none', background: 'transparent',
                    cursor: 'pointer', color: '#9ca3af', display: 'flex',
                    alignItems: 'center', justifyContent: 'center',
                    transition: 'color 0.15s',
                  }}
                  onMouseEnter={e => (e.currentTarget.style.color = '#6366f1')}
                  onMouseLeave={e => (e.currentTarget.style.color = '#9ca3af')}
                >
                  <ReloadOutlined style={{ fontSize: 14 }} spin={snRefreshing} />
                </button>
              </Tooltip>
            </div>

            {/* 提示信息 */}
            <div style={{
              marginTop: 8, padding: '8px 12px',
              background: '#eef2ff',
              border: '1px solid #c7d2fe',
              borderRadius: 8,
              display: 'flex', alignItems: 'center', gap: 7,
            }}>
              <SafetyCertificateOutlined style={{ color: '#6366f1', fontSize: 13, flexShrink: 0 }} />
              <span style={{ color: '#4b5563', fontSize: 12, lineHeight: 1.6 }}>
                复制设备序列号，前往{' '}
                <a
                  href="https://tool.example.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ color: '#6366f1', textDecoration: 'none', fontWeight: 600 }}
                  onMouseEnter={e => (e.currentTarget.style.textDecoration = 'underline')}
                  onMouseLeave={e => (e.currentTarget.style.textDecoration = 'none')}
                >
                  安服工具库&nbsp;<ExportOutlined style={{ fontSize: 10 }} />
                </a>
                {' '}获取 License 文件
              </span>
            </div>
          </div>

          {/* ── License 文件上传 ── */}
          <div style={{ marginBottom: 28 }}>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#374151', marginBottom: 8 }}>
              License 文件
            </label>

            {licenseFile ? (
              /* 场景1：合法文件 - 绿色成功状态 */
              <div style={{
                borderRadius: 10, padding: '14px 16px',
                background: '#f0fdf4',
                border: '1.5px solid #86efac',
                display: 'flex', alignItems: 'center', gap: 10,
              }}>
                <CheckCircleFilled style={{ fontSize: 20, color: '#22c55e', flexShrink: 0 }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{
                    fontSize: 13, fontWeight: 600, color: '#15803d',
                    whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                  }}>
                    {licenseFile.name}
                  </div>
                  <div style={{ fontSize: 11, color: '#86efac', marginTop: 2 }}>
                    {(licenseFile.size / 1024).toFixed(1)} KB · License 验证通过
                  </div>
                </div>
                <Tooltip title="移除文件">
                  <button
                    onClick={() => { setLicenseFile(null); setLogging(false); }}
                    style={{
                      width: 28, height: 28, border: 'none', background: 'transparent',
                      cursor: 'pointer', color: '#86efac', display: 'flex',
                      alignItems: 'center', justifyContent: 'center', borderRadius: 6,
                    }}
                    onMouseEnter={e => (e.currentTarget.style.background = '#dcfce7')}
                    onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                  >
                    <DeleteOutlined style={{ fontSize: 13 }} />
                  </button>
                </Tooltip>
              </div>
            ) : licenseError ? (
              /* 场景2-5：校验失败 - 红色错误状态 */
              <div style={{
                borderRadius: 10, padding: '14px 16px',
                background: '#fff5f5',
                border: '1.5px solid #fca5a5',
                display: 'flex', alignItems: 'flex-start', gap: 10,
              }}>
                <CloseCircleFilled style={{ fontSize: 20, color: '#ef4444', flexShrink: 0, marginTop: 1 }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{
                    fontSize: 13, fontWeight: 600, color: '#991b1b',
                    whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                    marginBottom: 3,
                  }}>
                    {licenseError.file.name}
                  </div>
                  <div style={{ fontSize: 12, color: '#dc2626', lineHeight: 1.5 }}>
                    {licenseError.msg}
                  </div>
                  <button
                    onClick={() => { setLicenseError(null); fileInputRef.current?.click(); }}
                    style={{
                      marginTop: 8, padding: '3px 10px',
                      fontSize: 12, fontWeight: 600, color: '#6366f1',
                      background: 'transparent', border: '1px solid #a5b4fc',
                      borderRadius: 6, cursor: 'pointer',
                      transition: 'all 0.15s',
                    }}
                    onMouseEnter={e => {
                      e.currentTarget.style.background = '#eef2ff';
                      e.currentTarget.style.borderColor = '#6366f1';
                    }}
                    onMouseLeave={e => {
                      e.currentTarget.style.background = 'transparent';
                      e.currentTarget.style.borderColor = '#a5b4fc';
                    }}
                  >
                    重新选择
                  </button>
                </div>
              </div>
            ) : (
              <div
                onClick={() => fileInputRef.current?.click()}
                onDragOver={e => { e.preventDefault(); setDragging(true); }}
                onDragLeave={() => setDragging(false)}
                onDrop={handleDrop}
                style={{
                  borderRadius: 10,
                  padding: '24px 20px',
                  background: dragging ? '#eef2ff' : '#fafafa',
                  border: `2px dashed ${dragging ? '#6366f1' : '#d1d5db'}`,
                  textAlign: 'center',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                }}
                onMouseEnter={e => {
                  if (!dragging) {
                    (e.currentTarget as HTMLDivElement).style.borderColor = '#a5b4fc';
                    (e.currentTarget as HTMLDivElement).style.background = '#f5f3ff';
                  }
                }}
                onMouseLeave={e => {
                  if (!dragging) {
                    (e.currentTarget as HTMLDivElement).style.borderColor = '#d1d5db';
                    (e.currentTarget as HTMLDivElement).style.background = '#fafafa';
                  }
                }}
              >
                <InboxOutlined style={{
                  fontSize: 32,
                  color: dragging ? '#6366f1' : '#d1d5db',
                  display: 'block',
                  marginBottom: 8,
                }} />
                <div style={{ fontSize: 13, color: dragging ? '#6366f1' : '#6b7280', marginBottom: 4, fontWeight: 500 }}>
                  点击选择或拖拽 License 文件到此处
                </div>
                <div style={{ fontSize: 11, color: '#d1d5db' }}>
                  支持 .lic / .license / .key / .dat 格式
                </div>
              </div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept=".lic,.license,.key,.dat"
              style={{ display: 'none' }}
              onChange={handleFileChange}
            />
          </div>

          {/* ── 登录按钮 ── */}
          <Button
            type="primary"
            size="large"
            block
            disabled={!licenseFile}
            loading={logging}
            onClick={handleLogin}
            style={{
              height: 46,
              borderRadius: 10,
              fontSize: 15,
              fontWeight: 600,
              background: licenseFile ? 'linear-gradient(90deg, #6366f1, #8b5cf6)' : undefined,
              border: 'none',
              boxShadow: licenseFile ? '0 6px 20px rgba(99,102,241,0.3)' : undefined,
            }}
            icon={!logging && licenseFile ? <RightOutlined /> : undefined}
          >
            {logging ? '正在激活…' : licenseFile ? '激活并登录' : '登录'}
          </Button>

          {/* 底部版权 */}
          <div style={{ textAlign: 'center', marginTop: 28 }}>
            <Text style={{ fontSize: 12, color: '#d1d5db' }}>
              © 2025 SentinelAI · 企业版 v2.4.0
            </Text>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
