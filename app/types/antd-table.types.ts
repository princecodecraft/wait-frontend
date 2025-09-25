export interface AntdTableColumnsType {
  title: string | null;
  dataIndex: string;
  key: string;
  className?: string;
  render?: (text: any, record: any) => React.ReactNode;
}
export interface AntdTableProps {
  columns: AntdTableColumnsType[];
  dataSource: any[];
  rowKey?: string;
  pageTitle?: string;
  addNewText?: string;
  onAddNewClick?: () => void;
  extraButtons?: React.ReactNode[];
  [key: string]: any;
}
