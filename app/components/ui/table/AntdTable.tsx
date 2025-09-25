'use client';
import React from 'react';
import { Table, ConfigProvider } from 'antd';
import { AntdTableProps } from '@/types/antd-table.types';

const ReusableTable = ({ columns, dataSource, rowKey = 'key', ...restProps }) => {
  return (
    <Table
      columns={columns}
      dataSource={dataSource}
      pagination={false}
      rowKey={rowKey}
      className="w-full border-t-0"
      scroll={{ x: 'max-content' }} // Enable horizontal scrolling on small screens
      {...restProps}
    />
  );
};

const AntdTable = ({
  columns,
  dataSource,
  rowKey,
  pageTitle,
  addNewText,
  onAddNewClick,
  extraButtons,
  ...restProps
}: AntdTableProps) => {
  return (
    <ConfigProvider
      theme={{
        components: {
          Table: {
            headerBg: '#96bf8a',
            headerColor: '#1f2937',
            headerBorderRadius: 0,
          },
        },
      }}
    >
      <div className="bg-white rounded-lg shadow-md overflow-x-auto">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center rounded-t-lg">
          <h2
            className="text-white bg-secondary px-4 sm:px-6 py-2.5 text-base sm:text-lg font-semibold w-full sm:w-auto"
            style={{ borderTopRightRadius: '50px' }}
          >
            {pageTitle || 'Data'}
          </h2>
          <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-2 sm:space-y-0 sm:space-x-4 mt-2 sm:mt-0 w-full sm:w-auto">
            {addNewText && onAddNewClick && (
              <button
                className="text-center px-4 sm:px-6 py-2 text-sm sm:text-base rounded-bl-full transition bg-secondary hover:bg-primary hover:shadow-md cursor-pointer text-white w-full sm:w-auto"
                onClick={onAddNewClick}
              >
                {addNewText}
              </button>
            )}
            {extraButtons &&
              extraButtons.map((btn, idx) => (
                <button
                  key={idx}
                  className="flex items-center text-[#264653] px-3 sm:px-4 py-2 rounded-md hover:shadow-md cursor-pointer text-sm sm:text-base w-full sm:w-auto"
                >
                  <svg
                    className="w-4 h-4 sm:w-5 sm:h-5 mr-2"
                    focusable="false"
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                  >
                    <path d="M19 9h-4V3H9v6H5l7 7zM5 18v2h14v-2z" />
                  </svg>
                  {btn}
                </button>
              ))}
          </div>
        </div>

        <ReusableTable
          columns={columns}
          dataSource={dataSource}
          rowKey={rowKey}
          bordered={false}
          className="ant-table-custom"
          {...restProps}
        />
      </div>
    </ConfigProvider>
  );
};

export default AntdTable;
