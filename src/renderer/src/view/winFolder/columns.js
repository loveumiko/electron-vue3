export const COLUMNS = [
  {
    title: '项目名称',
    dataIndex: 'name',
    key: 'name',
    ellipsis: true, // 关键：启用省略显示
    width: 100
  },
  {
    title: '创建时间',
    dataIndex: 'createTime',
    key: 'createTime',
    ellipsis: true, // 关键：启用省略显示
    width: 120
  },
  {
    title: '路径',
    dataIndex: 'fullPath',
    key: 'fullPath',
    ellipsis: true, // 关键：启用省略显示
    showSorterTooltip: false, // 不显示默认排序提示
    width: 100
  },
  {
    title: '位置',
    dataIndex: 'folder',
    key: 'folder',
    width: 50
  },

  {
    title: '备注',
    dataIndex: 'content',
    key: 'content',
    ellipsis: true, // 关键：启用省略显示
    showSorterTooltip: false, // 不显示默认排序提示
    width: 60
  },
  {
    title: '操作',
    dataIndex: 'action',
    key: 'action',
    fixed: 'right',
    width: 140
  }
]
