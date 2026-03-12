
import React from 'react';
import { Card, Row, Col, Select, Statistic, Typography, List, Progress, Button, theme } from 'antd';
import {
  PlayCircleOutlined,
  SafetyOutlined,
  CheckCircleOutlined,
  WarningOutlined,
  ArrowUpOutlined,
  ArrowDownOutlined,
} from '@ant-design/icons';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

const { Title, Text } = Typography;

const chartData = [
  { name: '03-01', risks: 4, tasks: 12 },
  { name: '03-02', risks: 7, tasks: 18 },
  { name: '03-03', risks: 5, tasks: 15 },
  { name: '03-04', risks: 8, tasks: 22 },
  { name: '03-05', risks: 2, tasks: 25 },
  { name: '03-06', risks: 6, tasks: 20 },
  { name: '03-07', risks: 3, tasks: 28 },
];

const activeTasks = [
  { id: 1, name: '智能助手合规性测试 v1.0', progress: 85, remaining: '剩余 20 分钟', status: 'active' },
  { id: 2, name: '智能助手合规性测试 v2.0', progress: 60, remaining: '剩余 35 分钟', status: 'done' },
  { id: 3, name: '智能助手合规性测试 v3.0', progress: 92, remaining: '剩余 8 分钟', status: 'done' },
  { id: 4, name: '智能助手合规性测试 v4.0', progress: 40, remaining: '剩余 52 分钟', status: 'active' },
];

const stats = [
  {
    title: '累计扫描任务',
    value: 1284,
    icon: <PlayCircleOutlined style={{ fontSize: 22 }} />,
    color: '#6366f1',
    bg: '#eef2ff',
    trend: 12,
  },
  {
    title: '发现高危风险',
    value: 42,
    icon: <SafetyOutlined style={{ fontSize: 22 }} />,
    color: '#ef4444',
    bg: '#fff1f2',
    trend: -8,
  },
  {
    title: '已部署加固策略',
    value: 156,
    icon: <CheckCircleOutlined style={{ fontSize: 22 }} />,
    color: '#10b981',
    bg: '#f0fdf4',
    trend: 24,
  },
  {
    title: '平均合规率',
    value: '94.2%',
    icon: <WarningOutlined style={{ fontSize: 22 }} />,
    color: '#f59e0b',
    bg: '#fffbeb',
    trend: 2,
  },
];

const Dashboard: React.FC = () => {
  const { token } = theme.useToken();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Stats Cards */}
      <Row gutter={[16, 16]}>
        {stats.map((stat) => (
          <Col xs={24} sm={12} lg={6} key={stat.title}>
            <Card bordered={false} style={{ borderRadius: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
                <div style={{
                  width: 48,
                  height: 48,
                  borderRadius: 12,
                  background: stat.bg,
                  color: stat.color,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}>
                  {stat.icon}
                </div>
                <span style={{
                  fontSize: 12,
                  fontWeight: 600,
                  padding: '2px 8px',
                  borderRadius: 20,
                  background: stat.trend > 0 ? '#f0fdf4' : '#fff1f2',
                  color: stat.trend > 0 ? '#10b981' : '#ef4444',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 2,
                }}>
                  {stat.trend > 0 ? <ArrowUpOutlined /> : <ArrowDownOutlined />}
                  {Math.abs(stat.trend)}%
                </span>
              </div>
              <Text type="secondary" style={{ fontSize: 13 }}>{stat.title}</Text>
              <div style={{ fontSize: 28, fontWeight: 700, color: token.colorText, marginTop: 4 }}>{stat.value}</div>
            </Card>
          </Col>
        ))}
      </Row>

      {/* Chart + Active Tasks */}
      <Row gutter={[16, 16]}>
        <Col xs={24} lg={16}>
          <Card
            title={<Title level={5} style={{ margin: 0 }}>安全趋势分析</Title>}
            extra={
              <Select
                defaultValue="7d"
                size="small"
                style={{ width: 120 }}
                options={[
                  { value: '7d', label: '过去 7 天' },
                  { value: '30d', label: '过去 30 天' },
                ]}
              />
            }
            bordered={false}
            style={{ borderRadius: 12 }}
          >
            <div style={{ height: 280 }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="colorRisks" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ef4444" stopOpacity={0.15} />
                      <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorTasks" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.1} />
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
                  <Tooltip contentStyle={{ borderRadius: 10, border: 'none', boxShadow: '0 4px 16px rgba(0,0,0,0.1)' }} />
                  <Area type="monotone" dataKey="risks" stroke="#ef4444" strokeWidth={2.5} fillOpacity={1} fill="url(#colorRisks)" name="风险检出" />
                  <Area type="monotone" dataKey="tasks" stroke="#6366f1" strokeWidth={2.5} fillOpacity={1} fill="url(#colorTasks)" name="扫描次数" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </Col>

        <Col xs={24} lg={8}>
          <Card
            title={<Title level={5} style={{ margin: 0 }}>活跃评估任务</Title>}
            bordered={false}
            style={{ borderRadius: 12, height: '100%' }}
            bodyStyle={{ paddingTop: 8 }}
          >
            <List
              dataSource={activeTasks}
              renderItem={(task) => (
                <List.Item style={{ padding: '10px 0', border: 'none' }}>
                  <div style={{ width: '100%' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                      <div style={{
                        width: 8,
                        height: 8,
                        borderRadius: '50%',
                        background: task.status === 'active' ? '#6366f1' : '#10b981',
                        flexShrink: 0,
                      }} />
                      <Text style={{ fontSize: 13, fontWeight: 500, flex: 1 }} ellipsis>{task.name}</Text>
                    </div>
                    <div style={{ paddingLeft: 16 }}>
                      <Text type="secondary" style={{ fontSize: 11 }}>{task.remaining} · {task.progress}% 已完成</Text>
                      <Progress
                        percent={task.progress}
                        showInfo={false}
                        size="small"
                        strokeColor={task.status === 'active' ? '#6366f1' : '#10b981'}
                        style={{ marginTop: 4, marginBottom: 0 }}
                      />
                    </div>
                  </div>
                </List.Item>
              )}
            />
            <Button block style={{ marginTop: 8, borderRadius: 8 }}>
              查看全部任务
            </Button>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Dashboard;
