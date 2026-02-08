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
            headerBg: '#eef2f7',
            headerColor: '#0f172a',
            headerBorderRadius: 12,
          },
        },
      }}
    >
      <div className="overflow-x-auto rounded-xl border border-app-default bg-app-surface shadow-theme-xs">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center rounded-t-lg">
          <h2
            className="w-full bg-app-primary px-4 py-2.5 text-base font-semibold text-white sm:w-auto sm:px-6 sm:text-lg"
            style={{ borderTopRightRadius: '50px' }}
          >
            {pageTitle || 'Data'}
          </h2>
          <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-2 sm:space-y-0 sm:space-x-4 mt-2 sm:mt-0 w-full sm:w-auto">
            {addNewText && onAddNewClick && (
              <button
                className="w-full cursor-pointer rounded-bl-full bg-app-primary px-4 py-2 text-center text-sm text-white transition hover:bg-[var(--color-app-secondary)] hover:shadow-md sm:w-auto sm:px-6 sm:text-base"
                onClick={onAddNewClick}
              >
                {addNewText}
              </button>
            )}
            {extraButtons &&
              extraButtons.map((btn, idx) => (
                <button
                  key={idx}
                  className="flex w-full cursor-pointer items-center rounded-md px-3 py-2 text-sm text-app-muted hover:bg-app-elevated hover:shadow-sm sm:w-auto sm:px-4 sm:text-base"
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
