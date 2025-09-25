import AntdTable from '@/components/ui/table/AntdTable';
import { AntdTableColumnsType } from '@/types/antd-table.types';
import { EyeOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { useRouter } from 'next/navigation';

const WarehouseList = () => {
  const router = useRouter();
  const handleView = record => {
    console.log('View record:', record);
  };

  const handleEdit = record => {
    router.push(`/admin/warehouse/form/${record.key}`);
  };

  const handleDelete = record => {
    console.log('Delete record:', record);
  };
  const columns: AntdTableColumnsType[] = [
    {
      title: 'Course Name',
      dataIndex: 'courseName',
      key: 'courseName',
    },
    {
      title: 'Course Category',
      dataIndex: 'courseCategory',
      key: 'courseCategory',
    },
    {
      title: 'Sub Category',
      dataIndex: 'subCategory',
      key: 'subCategory',
    },
    {
      title: 'Course Mode',
      dataIndex: 'courseMode',
      key: 'courseMode',
    },
    {
      title: 'Training Hours',
      dataIndex: 'trainingHours',
      key: 'trainingHours',
    },
    {
      title: 'Eligibility',
      dataIndex: 'eligibility',
      key: 'eligibility',
    },
    {
      title: 'Action',
      key: 'action',
      dataIndex: 'action',
      render: (_, record) => (
        <div className="flex space-x-2">
          <EyeOutlined
            className="text-gray-600 cursor-pointer"
            onClick={() => handleView(record)}
          />
          <EditOutlined
            className="text-gray-600 cursor-pointer"
            onClick={() => handleEdit(record)}
          />
          <DeleteOutlined
            className="text-red-500 cursor-pointer"
            onClick={() => handleDelete(record)}
          />
        </div>
      ),
    },
  ];

  const data = [
    {
      key: '1',
      courseName: 'CLOUD TESTING',
      courseCategory: 'CLOUD TESTING',
      subCategory: 'CLOUD TESTING',
      courseMode: 'ONLINE',
      trainingHours: 1000,
      eligibility: 'GRADUATION & ABO',
    },
    {
      key: '2',
      courseName: 'BROWSER STACK',
      courseCategory: 'MOBILE APPLICATION',
      subCategory: 'ANDROID DEVELOPMENT',
      courseMode: 'ONLINE',
      trainingHours: 1000,
      eligibility: 'GRADUATION & ABO',
    },
  ];
  return (
    <>
      <AntdTable
        columns={columns}
        dataSource={data}
        rowKey="key"
        pageTitle="Warehouse List"
        addNewText="Add Warehouse"
        onAddNewClick={() => router.push('/admin/warehouse/form')}
      />
    </>
  );
};

export default WarehouseList;
