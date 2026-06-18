## 1. 架构设计

```mermaid
graph TB
    subgraph Frontend["前端层"]
        A["React SPA"]
        A1["路由管理"]
        A2["状态管理"]
        A3["组件库"]
    end
    subgraph DataLayer["数据层"]
        B["Mock 数据服务"]
        B1["本地 JSON 存储"]
        B2["状态持久化"]
    end
    A --> A1
    A --> A2
    A --> A3
    A1 --> B
    A2 --> B2
    B --> B1
```

## 2. 技术说明

- **前端框架**：React@18 + TypeScript
- **样式方案**：Tailwind CSS@3
- **构建工具**：Vite
- **路由**：React Router@6
- **图表库**：Recharts
- **图标库**：Lucide React
- **日期处理**：date-fns
- **后端**：无（纯前端 Mock 数据模拟）
- **数据库**：无（使用 localStorage + 内存 Mock 数据）

## 3. 路由定义

| 路由 | 用途 |
|------|------|
| `/login` | 登录页，角色选择与认证 |
| `/dashboard` | 被保险人仪表盘 |
| `/claim/new` | 新建理赔申请 |
| `/claims` | 我的理赔列表 |
| `/claim/:id` | 理赔详情页 |
| `/specialist` | 专员工作台 |
| `/specialist/review/:id` | 专员审核详情 |
| `/specialist/survey` | 查勘管理 |
| `/specialist/approval/:id` | 审批付款 |
| `/admin/stats` | 统计分析 |

## 4. 数据模型

### 4.1 数据模型定义

```mermaid
erDiagram
    User ||--o{ Claim : "提交"
    Specialist ||--o{ Claim : "审核"
    Claim ||--o{ Document : "包含"
    Claim ||--o{ ClaimStatus : "经历"
    Claim ||--o{ Survey : "关联"
    Claim ||--o{ Notification : "触发"
    Claim }|--|| InsuranceType : "属于"

    User {
        string id PK
        string name
        string phone
        string role
        string bankAccount
    }
    Specialist {
        string id PK
        string name
        string insuranceTypeId FK
    }
    InsuranceType {
        string id PK
        string name
        string code
    }
    Claim {
        string id PK
        string userId FK
        string specialistId FK
        string insuranceTypeId FK
        string currentStatus
        string accidentDescription
        datetime accidentTime
        string accidentLocation
        datetime createdAt
        datetime updatedAt
        string reviewResult
        string rejectReason
        float claimAmount
        float approvedAmount
        string bankAccount
        string decisionDocUrl
    }
    Document {
        string id PK
        string claimId FK
        string fileName
        string fileUrl
        string fileType
        string category
        boolean isMissing
        string missingNote
        datetime uploadedAt
    }
    ClaimStatus {
        string id PK
        string claimId FK
        string status
        string operator
        string remark
        datetime createdAt
    }
    Survey {
        string id PK
        string claimId FK
        datetime surveyTime
        string surveyLocation
        string surveyor
        string result
        string photos
        datetime createdAt
    }
    Notification {
        string id PK
        string claimId FK
        string userId FK
        string type
        string title
        string content
        boolean isRead
        datetime createdAt
    }
```

### 4.2 核心状态枚举

```
ClaimStatus:
  - SUBMITTED     已提交
  - ACCEPTED      已受理
  - INVESTIGATING 调查核损中
  - SURVEYING     现场查勘中
  - APPROVING     审批中
  - APPROVED      审批通过
  - REJECTED      拒赔
  - PAYING        付款中
  - PAID          已付款
  - CLOSED        已结案

DocumentCategory:
  - ACCIDENT_PHOTO    事故照片
  - MEDICAL_RECORD    医疗记录
  - POLICE_REPORT     交警报告
  - RECEIPT           费用凭证
  - ID_CARD           身份证明
  - OTHER             其他

NotificationType:
  - STATUS_CHANGE     状态变更
  - SUPPLEMENT_REQUEST 补件通知
  - PAYMENT_NOTICE    付款通知
  - DECISION_NOTICE   决定通知
```

## 5. Mock 数据策略

使用内存中的 JavaScript 对象模拟数据库，初始化时预置以下数据：

- 3种险种：车险、健康险、财产险
- 5个被保险人用户、3个专员（分别对应3种险种）、1个管理员
- 15条理赔案件（覆盖各种状态阶段）
- 每条案件关联2-5个文档
- 每条案件关联完整的状态流转记录
- 3条现场查勘记录
- 若干通知记录

数据变更通过 React Context + useReducer 管理，关键操作同步到 localStorage 实现持久化。
