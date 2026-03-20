'use client';
import { Button, Card, Spin, DatePicker, Select } from 'antd';
import { useFormik, FormikProvider, Form } from 'formik';
import TextInput from '@/components/common/form/TextInput';
import SelectInput from '@/components/common/form/SelectInput';
import { useMemo, useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { toasts } from '@/hooks/useToast';
import { axiosClient } from '@/lib/http/axiosClient';
import { API_ENDPOINTS } from '@/lib/http/api-endpoints';
import { handleApiError } from '@/lib/http/handleApiError';
import { Truck, Save, DoorOpen, UserCheck, Clock, FileText, Edit, Calendar } from 'lucide-react';
import dayjs from 'dayjs';
import * as Yup from 'yup';

const VehicleExitForm = () => {
  const router = useRouter();
  const params = useParams();
  const exitId = params?.id ? Number(params.id) : null;
  const isEdit = !!exitId;

  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [entries, setEntries] = useState<any[]>([]);
  const [gates, setGates] = useState<any[]>([]);
  const [isReadOnly, setIsReadOnly] = useState(isEdit);
  const [record, setRecord] = useState<any>(null);

  const initialValues = {
    vehicleEntryId: null as number | null,
    exitGateId: null as number | null,
    exitVerifiedBy: '',
    exitTime: dayjs().toISOString(),
    exitRemarks: '',
    status: 'Completed',
  };

  const validationSchema = Yup.object().shape({
    vehicleEntryId: Yup.number().required('Entry ID is required').nullable(),
    exitGateId: Yup.number().required('Exit Gate is required').nullable(),
    exitVerifiedBy: Yup.string().required('Verifier name is required'),
    exitTime: Yup.string().required('Exit time is required'),
  });

  const formik = useFormik({
    initialValues,
    validationSchema,
    onSubmit: async values => {
      setSubmitting(true);
      try {
        const payload = {
          visitId: values.vehicleEntryId,
          exitGateId: values.exitGateId,
          verifiedBy: values.exitVerifiedBy,
          exitTime: values.exitTime,
          remarks: values.exitRemarks,
          finalQuantity: 0,
        };

        if (isEdit && exitId) {
          await axiosClient.patch(`${API_ENDPOINTS.VEHICLE_GATE_EXIT}/${exitId}`, payload);
          toasts.success('Vehicle exit updated successfully');
        } else {
          await axiosClient.post(API_ENDPOINTS.VEHICLE_GATE_EXIT, payload);
          toasts.success('Vehicle exit recorded successfully');
        }
        router.push('/admin/vehicle-exit');
      } catch (error) {
        handleApiError(error, toasts);
      } finally {
        setSubmitting(false);
      }
    },
  });

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [entriesRes, gatesRes] = await Promise.all([
          axiosClient.get(API_ENDPOINTS.VEHICLE_ENTRIES, {
            params: { status: 'InProgress', limit: 1000 },
          }),
          axiosClient.get(API_ENDPOINTS.GATES, { params: { limit: 1000 } }),
        ]);
        setEntries(entriesRes.data?.data?.data || []);
        setGates(gatesRes.data?.data?.data || []);

        if (isEdit && exitId) {
          const res = await axiosClient.get(`${API_ENDPOINTS.VEHICLE_GATE_EXIT}/${exitId}`);
          const recordData = res.data?.data;
          if (recordData) {
            setRecord(recordData);
            formik.setValues({
              vehicleEntryId: recordData.visitId,
              exitGateId: recordData.exitGateId || null,
              exitVerifiedBy: recordData.verifiedBy || '',
              exitTime: recordData.exitTime || dayjs().toISOString(),
              exitRemarks: recordData.remarks || '',
              status: 'Completed',
            });
          }
        }
      } catch (error) {
        handleApiError(error, toasts);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [isEdit, exitId]);

  const entryOptions = useMemo(
    () =>
      entries.map(e => ({
        label: `${e.visitId || e.id} - ${e.vehicle?.truckNumber}`,
        value: e.id,
      })),
    [entries],
  );

  const selectedEntry = useMemo(
    () => entries.find(e => e.id === formik.values.vehicleEntryId),
    [formik.values.vehicleEntryId, entries],
  );

  const DisplayField = ({ label, value, icon }: any) => (
    <div className="flex flex-col gap-2">
      <label className="text-sm font-medium text-app-muted">{label}</label>
      <div className="h-11 px-4 flex items-center bg-gray-50 border border-app-default rounded-xl font-semibold text-app-primary dark:bg-gray-800/50 text-base">
        {icon && <span className="mr-2 opacity-50">{icon}</span>}
        {value || '-'}
      </div>
    </div>
  );

  return (
    <Card
      className="rounded-2xl shadow-theme-md"
      title={
        <div className="flex items-center gap-3">
          <DoorOpen className="text-app-primary" />
          <span className="font-bold text-xl">
            {isEdit
              ? isReadOnly
                ? 'View Vehicle Exit'
                : 'Edit Vehicle Exit'
              : 'Vehicle Exit Record'}
          </span>
          {isEdit && isReadOnly && (
            <Button
              onClick={() => setIsReadOnly(false)}
              className="ml-auto rounded-xl border-app-primary text-app-primary hover:bg-app-primary hover:text-white transition-all font-semibold"
            >
              Edit Mode
            </Button>
          )}
        </div>
      }
    >
      <FormikProvider value={formik}>
        <Form className="flex flex-col gap-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {isReadOnly ? (
              <DisplayField
                label="Entry ID"
                value={record?.vehicleEntry?.visitId || record?.visitId}
                icon={<FileText size={18} />}
              />
            ) : (
              <SelectInput
                name="vehicleEntryId"
                label="Entry ID"
                required
                options={entryOptions}
                placeholder="Select active entry"
                searchEnabled
                disabled={isReadOnly}
              />
            )}

            <DisplayField
              label="Vehicle Number"
              value={
                record?.vehicleEntry?.vehicle?.truckNumber || selectedEntry?.vehicle?.truckNumber
              }
              icon={<Truck size={18} />}
            />

            {isReadOnly ? (
              <DisplayField
                label="Exit Gate"
                value={record?.exitGate?.gateName}
                icon={<DoorOpen size={18} />}
              />
            ) : (
              <SelectInput
                name="exitGateId"
                label="Exit Gate"
                required
                options={gates.map(g => ({ label: g.gateName, value: g.id }))}
                placeholder="Select exit gate"
                disabled={isReadOnly}
              />
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {isReadOnly ? (
              <DisplayField
                label="Verified By"
                value={record?.verifiedBy}
                icon={<UserCheck size={18} />}
              />
            ) : (
              <TextInput
                name="exitVerifiedBy"
                label="Verified By"
                required
                placeholder="Verifier Name"
                prefix={<UserCheck size={18} className="text-app-muted" />}
                disabled={isReadOnly}
              />
            )}

            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-app-muted">Exit Time</label>
              {isReadOnly ? (
                <div className="h-11 px-4 flex items-center bg-gray-50 border border-app-default rounded-xl font-semibold text-app-primary dark:bg-gray-800/50">
                  <Clock size={18} className="mr-2 opacity-50" />
                  {formik.values.exitTime
                    ? dayjs(formik.values.exitTime).format('DD MMM YYYY, hh:mm A')
                    : '-'}
                </div>
              ) : (
                <DatePicker
                  showTime
                  size="large"
                  className="w-full h-11 rounded-xl"
                  value={formik.values.exitTime ? dayjs(formik.values.exitTime) : null}
                  onChange={d => formik.setFieldValue('exitTime', d?.toISOString())}
                  disabled={isReadOnly}
                />
              )}
            </div>

            {isReadOnly ? (
              <DisplayField label="Remarks" value={record?.remarks} icon={<FileText size={18} />} />
            ) : (
              <TextInput
                name="exitRemarks"
                label="Remarks"
                placeholder="Notes..."
                prefix={<FileText size={18} className="text-app-muted" />}
                disabled={isReadOnly}
              />
            )}
          </div>

          <div className="flex justify-end gap-4 pt-6 border-t">
            <Button size="large" onClick={() => router.back()} className="rounded-xl px-10">
              {isReadOnly ? 'Back' : 'Cancel'}
            </Button>
            {!isReadOnly && (
              <Button
                type="primary"
                size="large"
                htmlType="submit"
                loading={submitting}
                className="rounded-xl px-12 bg-app-primary border-none font-bold text-white hover:bg-app-primary/90"
                icon={<Save size={20} />}
              >
                {isEdit ? 'Update Record' : 'Record Vehicle Exit'}
              </Button>
            )}
          </div>
        </Form>
      </FormikProvider>
      {loading && (
        <div className="fixed inset-0 bg-white/50 backdrop-blur-sm flex items-center justify-center z-50">
          <Spin size="large" />
        </div>
      )}
    </Card>
  );
};

export default VehicleExitForm;
