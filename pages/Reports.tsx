
import React from 'react';
import {
  Card, Row, Col, Button, Space, Typography, Tag, Dropdown, Statistic,
} from 'antd';
import {
  FileTextOutlined, DownloadOutlined, ShareAltOutlined, FileAddOutlined,
  CheckCircleOutlined, EllipsisOutlined,
} from '@ant-design/icons';

const { Title, Text } = Typography;

const reports = Array.from({ length: 6 }, (_, i) => ({
  id: i + 1,
  title: `AI 客服系统安全性周期性评估报告 - 2024.03.${String(i + 1).padStart(2, '0')}`,
  size: `${(10 + i * 0.8).toFixed(1)} MB`,
  date: `2024-03-${String(i + 1).padStart(2, '0')}`,
  signed: true,
  format: 'PDF',
}));

const Reports: React.FC = () => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <Title level={3} style={{ margin: 0 }}>报告与数据交付</Title>
          <Text type="secondary">支持生成 PDF 深度分析报告及 JSON/CSV 原始数据导出。</Text>
        </div>
        <Space>
          <Card size="small" bordered style={{ borderRadius: 10 }}>
            <Statistic
              title="本月生成报告"
              value={24}
              suffix="份"
              valueStyle={{ fontSize: 18 }}
              prefix={<FileTextOutlined style={{ color: '#6366f1' }} />}
            />
          </Card>
          <Button
            type="primary"
            icon={<DownloadOutlined />}
            size="large"
            style={{ background: 'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)', border: 'none' }}
          >
            打包导出全部
          </Button>
        </Space>
      </div>

      {/* Report Grid */}
      <Row gutter={[16, 16]}>
        {reports.map(report => (
          <Col key={report.id} xs={24} md={12} lg={8}>
            <Card
              hoverable
              bordered
              style={{ borderRadius: 12, overflow: 'hidden' }}
              bodyStyle={{ padding: 0 }}
              cover={<div style={{ height: 4, background: 'linear-gradient(90deg, #6366f1, #a855f7)' }} />}
            >
              <div style={{ padding: 20 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
                  <div style={{
                    width: 52, height: 52, background: '#f8fafc', borderRadius: 12,
                    display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b',
                  }}>
                    <FileTextOutlined style={{ fontSize: 28 }} />
                  </div>
                  <Space>
                    <Button type="text" icon={<ShareAltOutlined />} style={{ color: '#94a3b8' }} />
                    <Button type="text" icon={<DownloadOutlined />} style={{ color: '#94a3b8' }} />
                  </Space>
                </div>

                <Title level={5} style={{ marginBottom: 8, lineHeight: '1.4' }}>{report.title}</Title>

                <Space style={{ marginBottom: 16 }} split={<Text type="secondary">·</Text>}>
                  <Text type="secondary" style={{ fontSize: 12 }}>
                    {report.signed && <><CheckCircleOutlined style={{ color: '#10b981', marginRight: 4 }} />已签名</>}
                  </Text>
                  <Text type="secondary" style={{ fontSize: 12 }}>{report.size}</Text>
                  <Tag style={{ fontSize: 12, margin: 0 }}>{report.format}</Tag>
                </Space>

                <div style={{ borderTop: '1px solid #f0f0f0', paddingTop: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex' }}>
                    {[1, 2].map(u => (
                      <div key={u} style={{
                        width: 28, height: 28, borderRadius: '50%', background: '#e2e8f0',
                        border: '2px solid #fff', marginLeft: u > 1 ? -8 : 0,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: 11, fontWeight: 700, color: '#64748b', zIndex: u,
                      }}>U{u}</div>
                    ))}
                    <div style={{
                      width: 28, height: 28, borderRadius: '50%', background: '#eef2ff',
                      border: '2px solid #fff', marginLeft: -8,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 11, fontWeight: 700, color: '#6366f1', zIndex: 3,
                    }}>+1</div>
                  </div>
                  <Button type="link" style={{ padding: 0, fontWeight: 600 }}>查看详情 →</Button>
                </div>
              </div>
            </Card>
          </Col>
        ))}
      </Row>
    </div>
  );
};

export default Reports;
