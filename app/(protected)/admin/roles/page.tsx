"use client";
import React, { useState } from "react";
import { Formik, Form } from "formik";
import TextInput from "@/components/common/form/TextInput";
import SelectInput from "@/components/common/form/SelectInput";
import { Modal } from "@/components/ui/modal";
import { Table, Tag, Button, Space } from "antd";
import { roleInitialValues, roleValidationSchema } from "@validators/roles.validator";
import FilterBox from "@/components/ui/filter/FilterBox";
import { EditOutlined } from "@ant-design/icons";
// Mock data (replace with API call)
const initialRoles = [
  { id: 1, name: "admin", displayName: "Administrator", status: true },
  { id: 2, name: "user", displayName: "User", status: true },
  { id: 3, name: "manager", displayName: "Manager", status: false },
];

const RolesPage = () => {
  const [roles, setRoles] = useState(initialRoles);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<any | null>(null);
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  const toggleFilter = () => {
    setIsFilterOpen((prev) => !prev);
  };
  const handleAddNew = () => {
    setEditingRole(null);
    setIsModalOpen(true);
  };

  const handleEdit = (role: any) => {
    setEditingRole(role);
    setIsModalOpen(true);
  };

  const handleSubmit = (values: any) => {
    if (editingRole) {
      // Update existing
      setRoles((prev) =>
        prev.map((r) => (r.id === editingRole.id ? { ...editingRole, ...values } : r))
      );
    } else {
      // Add new
      setRoles((prev) => [...prev, { id: prev.length + 1, ...values }]);
    }
    setIsModalOpen(false);
  };

  const columns: any = [
    {
      title: "Role Key",
      dataIndex: "name",
      key: "name",
      responsive: ["sm"],
    },
    {
      title: "Display Name",
      dataIndex: "displayName",
      key: "displayName",
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: (status: boolean) => (
        <Tag
          color={status ? "green" : "red"}
          className="rounded-full px-3 py-1 text-sm"
        >
          {status ? "Active" : "Inactive"}
        </Tag>
      ),
    },
    {
      title: "Actions",
      key: "actions",
      render: (_: any, record: any) => (
        <Space>
          <Button
            type="primary"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
          >
            Edit
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <>
      <FilterBox
        isFilterOpen={isFilterOpen}
        toggleFilter={() => setIsFilterOpen(!isFilterOpen)}
        title="Filter"
        hint="Click to search"
      >
        <Formik
          initialValues={{ name: "" }}
          onSubmit={(values) => console.log("Submitted:", values)}
        >
          <Form>
            <TextInput name="name" label="Name" />
            {/* Add more form fields here if needed */}
          </Form>
        </Formik>
      </FilterBox>
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex justify-end items-center">
          <button
            onClick={handleAddNew}
            className="bg-primary text-white px-4 py-2 rounded"
          >
            + Add New
          </button>
        </div>
        <Table
          columns={columns}
          dataSource={roles}
          rowKey="id"
          pagination={{ pageSize: 10 }}
          className="mt-4"
          scroll={{ x: true }}
        />
        {/* Modal for Add/Edit */}
        <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} className="max-w-lg mx-auto p-6">
          <Formik
            initialValues={
              editingRole || roleInitialValues
            }
            validationSchema={roleValidationSchema}
            onSubmit={handleSubmit}
          >
            <Form className="space-y-4">
              <TextInput name="name" label="Role Key" required placeholder="Enter Role Key" />
              <TextInput name="displayName" label="Display Name" required placeholder="Enter Display Name" />
              <SelectInput
                name="status"
                label="Status"
                required
                options={[
                  { label: "Active", value: true },
                  { label: "Inactive", value: false },
                ]}
              />
              <div className="flex justify-end gap-2 pt-4">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-gray-200 rounded"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-secondary text-white rounded"
                >
                  {editingRole ? "Update" : "Create"}
                </button>
              </div>
            </Form>
          </Formik>
        </Modal>
      </div>
    </>
  );
};

export default RolesPage;
