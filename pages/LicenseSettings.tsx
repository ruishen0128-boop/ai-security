
import React from 'react';
import {
  Card, Row, Col, Typography, Button, Tag, Space, Divider, Tooltip, message, Alert,
} from 'antd';
import {
  KeyOutlined, SafetyCertificateOutlined, CopyOutlined,
  SyncOutlined, ExportOutlined,
  UserOutlined, AppstoreOutlined, CalendarOutlined, DesktopOutlined,
  ExclamationCircleOutlined,
} from '@ant-design/icons';

const { Title, Text } = Typography;

/* ── 演示用静态授权数据 ── */
const LICENSE = {
  customerName: '某某金融集团',
  scenario: 'AI 大模型安全评估',
  expireDate: '2026-03-24',          // 剩余 15 天 → Expiring（橙色）
  hardwareCode: '8f9a2b7c-1e4d-4f0a-9d3b-6e5c4a2b1f0d_ENT_ANT_FIN_001',
  licenseKey: 'SK-8293-XXXX-XXXX-9281',
};

const getDaysLeft = (dateStr: string) => {
  const expire = new Date(dateStr).getTime();
  const now = new Date('2026-03-09').getTime(); // 演示固定今日
  return Math.ceil((expire - now) / (1000 * 60 * 60 * 24));
};

type LicenseStatusType = 'active' | 'expiring' | 'expired' | 'invalid';

const getStatus = (daysLeft: number): LicenseStatusType => {
  if (daysLeft < 0) return 'expired';
  if (daysLeft <= 30) return 'expiring';
  return 'active';
};

const STATUS_CONFIG: Record<LicenseStatusType, { label: string; color: string; tagColor: string }> = {
  active:   { label: '授权有效', color: '#16a34a', tagColor: 'success' },
  expiring: { label: '即将到期', color: '#d97706', tagColor: 'warning' },
  expired:  { label: '已过期',   color: '#dc2626', tagColor: 'error' },
  invalid:  { label: '授权无效', color: '#dc2626', tagColor: 'error' },
};

const LicenseSettings: React.FC = () => {
  const daysLeft = getDaysLeft(LICENSE.expireDate);
  const status = getStatus(daysLeft);
  const sc = STATUS_CONFIG[status];

  const copyText = (text: string, label: string) => {
    navigator.clipboard.writeText(text).then(() => message.success(`${label}已复制`));
  };

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 16 }}>

      {/* ── 到期提醒横幅（仅 Expiring 状态显示） ── */}
      {status === 'expiring' && (
        <div style={{
          background: '#fffbeb',
          border: '1px solid #fde68a',
          borderRadius: 8,
          padding: '10px 16px',
          display: 'flex',
          alignItems: 'center',
          gap: 8,
        }}>
          <ExclamationCircleOutlined style={{ color: '#d97706', fontSize: 15, flexShrink: 0 }} />
          <span style={{ fontSize: 13, color: '#92400e' }}>
            当前 License 将于 <strong>{LICENSE.expireDate}</strong> 到期（剩余 <strong>{daysLeft} 天</strong>），请尽快联系管理员申请续期，避免影响正常使用。
          </span>
        </div>
      )}

      {/* ── 授权信息卡片 ── */}
      <Card bordered={false} style={{ borderRadius: 16 }}>
        {/* 卡片标题栏 */}
        <div style={{
          background: '#f8fafc', borderRadius: 12, padding: '20px 24px', marginBottom: 24,
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        }}>
          <Space size={14}>
            <div style={{
              width: 52, height: 52, background: '#eef2ff', color: '#6366f1',
              borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <KeyOutlined style={{ fontSize: 26 }} />
            </div>
            <div>
              <Title level={4} style={{ margin: 0 }}>工具授权与认证</Title>
              <Text type="secondary" style={{ fontSize: 13 }}>管理当前设备的 License 授权状态</Text>
            </div>
          </Space>
          <Tag
            color={sc.tagColor}
            style={{ fontSize: 13, padding: '4px 14px', borderRadius: 20, fontWeight: 600 }}
          >
            {sc.label}
          </Tag>
        </div>

        {/* ── 授权信息字段 ── */}
        <Row gutter={[24, 20]} style={{ marginBottom: 24 }}>

          {/* 绑定客户名称 */}
          <Col span={12}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
              <div style={{ width: 32, height: 32, background: '#f1f5f9', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <UserOutlined style={{ color: '#64748b', fontSize: 14 }} />
              </div>
              <div>
                <Text type="secondary" style={{ fontSize: 12, display: 'block', marginBottom: 2 }}>绑定客户名称</Text>
                <Text strong style={{ fontSize: 14 }}>{LICENSE.customerName}</Text>
              </div>
            </div>
          </Col>

          {/* 使用场景 */}
          <Col span={12}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
              <div style={{ width: 32, height: 32, background: '#f1f5f9', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <AppstoreOutlined style={{ color: '#64748b', fontSize: 14 }} />
              </div>
              <div>
                <Text type="secondary" style={{ fontSize: 12, display: 'block', marginBottom: 2 }}>使用场景</Text>
                <Text strong style={{ fontSize: 14 }}>{LICENSE.scenario}</Text>
              </div>
            </div>
          </Col>

          {/* 授权状态 */}
          <Col span={12}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
              <div style={{ width: 32, height: 32, background: '#f1f5f9', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <SafetyCertificateOutlined style={{ color: '#64748b', fontSize: 14 }} />
              </div>
              <div>
                <Text type="secondary" style={{ fontSize: 12, display: 'block', marginBottom: 4 }}>授权状态</Text>
                <div style={{
                  display: 'inline-flex', alignItems: 'center', gap: 6,
                  padding: '3px 10px', borderRadius: 20,
                  background: `${sc.color}14`,
                  border: `1px solid ${sc.color}40`,
                }}>
                  <span style={{ width: 7, height: 7, borderRadius: '50%', background: sc.color, display: 'inline-block' }} />
                  <Text style={{ fontSize: 13, fontWeight: 600, color: sc.color }}>{sc.label}</Text>
                </div>
              </div>
            </div>
          </Col>

          {/* 有效期 */}
          <Col span={12}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
              <div style={{ width: 32, height: 32, background: '#f1f5f9', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <CalendarOutlined style={{ color: '#64748b', fontSize: 14 }} />
              </div>
              <div>
                <Text type="secondary" style={{ fontSize: 12, display: 'block', marginBottom: 2 }}>有效期</Text>
                <Text strong style={{ fontSize: 14 }}>
                  有效期至：{LICENSE.expireDate}
                </Text>
                <Text style={{ fontSize: 12, marginLeft: 6, color: sc.color, fontWeight: 600 }}>
                  （剩余 {daysLeft} 天）
                </Text>
              </div>
            </div>
          </Col>

          {/* 硬件特征码 */}
          <Col span={24}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
              <div style={{ width: 32, height: 32, background: '#f1f5f9', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <DesktopOutlined style={{ color: '#64748b', fontSize: 14 }} />
              </div>
              <div style={{ flex: 1 }}>
                <Text type="secondary" style={{ fontSize: 12, display: 'block', marginBottom: 4 }}>当前硬件特征码</Text>
                <div style={{
                  display: 'flex', alignItems: 'center', gap: 8,
                  padding: '8px 12px',
                  background: '#f8fafc', border: '1px solid #e5e7eb', borderRadius: 8,
                }}>
                  <Text style={{ fontFamily: 'monospace', fontSize: 13, color: '#475569', flex: 1, userSelect: 'all', wordBreak: 'break-all' }}>
                    {LICENSE.hardwareCode}
                  </Text>
                  <Tooltip title="复制硬件特征码">
                    <Button
                      type="text"
                      size="small"
                      icon={<CopyOutlined />}
                      style={{ flexShrink: 0, color: '#94a3b8' }}
                      onClick={() => copyText(LICENSE.hardwareCode, '硬件特征码')}
                    />
                  </Tooltip>
                </div>
                <Text type="secondary" style={{ fontSize: 11, marginTop: 4, display: 'block' }}>
                  只读 · 复制后前往安服工具库申请对应 License
                </Text>
              </div>
            </div>
          </Col>
        </Row>

        <Divider style={{ margin: '4px 0 20px' }} />

        {/* 数据安全说明 */}
        <Alert
          icon={<SafetyCertificateOutlined />}
          showIcon
          type="info"
          message="数据安全与隔离说明"
          description="您的实例已绑定至专属租户空间，所有评估语料、模型调优参数及扫描报告均经过 AES-256 加密存储。本工具不会将您的敏感数据用于其他客户的模型训练。"
          style={{ borderRadius: 10 }}
        />
      </Card>

      {/* ── 快捷操作 ── */}
      <Row gutter={16}>
        <Col span={24}>
          <Card hoverable bordered style={{ borderRadius: 12, cursor: 'pointer' }}
            onClick={() => message.success('已是最新版本 v2.4.0')}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Space>
                <div style={{ width: 40, height: 40, background: '#f8fafc', color: '#64748b', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <SyncOutlined style={{ fontSize: 20 }} />
                </div>
                <div>
                  <Text strong style={{ display: 'block' }}>检查版本更新</Text>
                  <Text type="secondary" style={{ fontSize: 12 }}>当前版本: v2.4.0 (Stable)</Text>
                </div>
              </Space>
              <ExportOutlined style={{ color: '#94a3b8' }} />
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default LicenseSettings;
