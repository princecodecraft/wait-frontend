'use client';
import FileInput from '@/components/common/form/FileInput';
import RichTextInput from '@/components/common/form/RichTextInput';
import SelectInput from '@/components/common/form/SelectInput';
import TextAreaInput from '@/components/common/form/TextAreaInput';
import TextInput from '@/components/common/form/TextInput';
import { Button } from 'antd';
import { Form, Formik } from 'formik';
import { CameraOutlined } from "@ant-design/icons";
import CheckboxInput from '@/components/common/form/CheckboxInput';


const WarehousePage = () => {
  return (
    <div className="w-full bg-gray-100 rounded-xl p-4">
      <h4 className="text-green-600 font-semibold border-b-2 border-green-600 inline-block">
        <CameraOutlined className="text-xl text-[#004953]" /> Add new Device
      </h4>
      <div className="min-h-full w-full bg-white rounded-xl px-4 py-2 my-2">
        {/* For First Section */}
        <div className='my-4'>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Formik
              initialValues={{ name: '' }}
              onSubmit={values => console.log('Submitted:', values)}
            >
              <Form>
                <TextInput name="deviceName" label="Device Name:" required />
              </Form>
            </Formik>
            <Formik
              initialValues={{ name: '' }}
              onSubmit={values => console.log('Submitted:', values)}
            >
              <Form>
                <SelectInput
                  name="deviceType"
                  label="Device Type:"
                  required
                  options={[
                    { label: 'A', value: true },
                    { label: 'B', value: false },
                    { label: 'C', value: false },
                    { label: 'D', value: false },
                  ]}
                />
              </Form>
            </Formik>
            <Formik
              initialValues={{ name: '' }}
              onSubmit={values => console.log('Submitted:', values)}
            >
              <Form>
                <SelectInput
                  name="warehouse"
                  label="Warehouse:"
                  required
                  options={[
                    { label: '1', value: true },
                    { label: '2', value: false },
                    { label: '3', value: false },
                    { label: '4', value: false },
                  ]}
                />
              </Form>
            </Formik>
            <Formik
              initialValues={{ name: '' }}
              onSubmit={values => console.log('Submitted:', values)}
            >
              <Form>
                <TextInput name="zone" label="Zone | Area:" required />
              </Form>
            </Formik>
          </div>
        </div>

        {/* For Network COnfiguration */}
        <div>
          <div className="flex items-center gap-4 my-4">
            {/* Left half */}
            <div className="flex items-center w-1/2">
              <h3 className="whitespace-nowrap me-2">Network Configuration</h3>
              <div className="flex-1 border-t border-dotted border-gray-400"></div>
            </div>

            {/* Right half */}
            <div className="w-1/2">
              <Formik
                initialValues={{ isCloudBridgeEnabled: false }}
                onSubmit={(values) => console.log('Submitted:', values)}
              >
                <Form>
                  <CheckboxInput
                    name="isCloudBridgeEnabled"
                    label="Is Cloud Bridge Enabled:"
                  />
                </Form>
              </Formik>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Formik
              initialValues={{ name: '' }}
              onSubmit={values => console.log('Submitted:', values)}
            >
              <Form>
                <TextInput name="localIpAddress" label="Local IP Address:" required />
              </Form>
            </Formik>
            <Formik
              initialValues={{ name: '' }}
              onSubmit={values => console.log('Submitted:', values)}
            >
              <Form>
                <TextInput name="portNumber" label="Port Number:" required />
              </Form>
            </Formik>
            <Formik
              initialValues={{ name: '' }}
              onSubmit={values => console.log('Submitted:', values)}
            >
              <Form>
                <SelectInput
                  name="deviceProtocol"
                  label="Device Protocol:"
                  disabled
                  options={[
                    { label: '1', value: true },
                    { label: '2', value: false },
                    { label: '3', value: false },
                    { label: '4', value: false },
                  ]}
                />
              </Form>
            </Formik>
            <Formik
              initialValues={{ name: '' }}
              onSubmit={values => console.log('Submitted:', values)}
            >
              <Form>
                <TextInput name="lanGateway" label="Lan Gateway:" required />
              </Form>
            </Formik>
          </div>
        </div>

        {/* For Device Setting */}
        <div>
          <div className="flex items-center gap-2 my-4 ">
            <h3 className="whitespace-nowrap me-2">Device Setting</h3>
            <div className="flex-1 border-t border-dotted border-gray-400"></div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Formik
              initialValues={{ name: '' }}
              onSubmit={values => console.log('Submitted:', values)}
            >
              <Form>
                <TextInput name="cameraStreamURL" label="Camera Stream URL(RTSP):" required />
              </Form>
            </Formik>
            <Formik
              initialValues={{ name: '' }}
              onSubmit={values => console.log('Submitted:', values)}
            >
              <Form>
                <SelectInput
                  name="resolution"
                  label="Resolution"
                  required
                  options={[
                    { label: '1', value: true },
                    { label: '2', value: false },
                    { label: '3', value: false },
                    { label: '4', value: false },
                  ]}
                />
              </Form>
            </Formik>
            <Formik
              initialValues={{ name: '' }}
              onSubmit={values => console.log('Submitted:', values)}
            >
              <Form>
                <TextInput name="cameraFps" label="Camera FPS:" required />
              </Form>
            </Formik>
            <Formik
              initialValues={{ isCloudBridgeEnabled: false }}
              onSubmit={(values) => console.log('Submitted:', values)}
            >
              <Form>
                <CheckboxInput
                  name="enableMotionDetection"
                  label="Enable Motion Detection?:"
                />
              </Form>
            </Formik>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 my-4">
            <Formik
              initialValues={{ name: '' }}
              onSubmit={values => console.log('Submitted:', values)}
            >
              <Form>
                <SelectInput
                  name="sensorType"
                  label="Sensor Type"
                  required
                  options={[
                    { label: '1', value: true },
                    { label: '2', value: false },
                    { label: '3', value: false },
                    { label: '4', value: false },
                  ]}
                />
              </Form>
            </Formik>
            <Formik
              initialValues={{ name: '' }}
              onSubmit={values => console.log('Submitted:', values)}
            >
              <Form>
                <TextInput name="reportingInterval" label="Reporting Interval - (in seconds):" required />
              </Form>
            </Formik>
            <Formik
              initialValues={{ isCloudBridgeEnabled: false }}
              onSubmit={(values) => console.log('Submitted:', values)}
            >
              <Form>
                <CheckboxInput
                  name="dataAggregation"
                  label="Data Aggregation:"
                />
              </Form>
            </Formik>
          </div>
        </div>

        {/* For Assigned Person */}
        <div>
          <div className="flex items-center gap-2 my-4 ">
            <h3 className="whitespace-nowrap me-2">Assigned Person</h3>
            <div className="flex-1 border-t border-dotted border-gray-400"></div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Formik
              initialValues={{ name: '' }}
              onSubmit={values => console.log('Submitted:', values)}
            >
              <Form>
                <SelectInput
                  name="deviceManager"
                  label="Device Manager"
                  required
                  options={[
                    { label: '1', value: true },
                    { label: '2', value: false },
                    { label: '3', value: false },
                    { label: '4', value: false },
                  ]}
                />
              </Form>
            </Formik>
            <Formik
              initialValues={{ name: '' }}
              onSubmit={values => console.log('Submitted:', values)}
            >
              <Form>
                <TextInput name="alertContactNumber" label="Alert Contact Number:" required />
              </Form>
            </Formik>
          </div>
        </div>

        {/* Add Device Button */}
        <div className="flex justify-end my-4">
          <Button
            type="primary"
            className="!bg-[#006400] hover:!bg-[#00363D] !border-none !shadow-sm px-6 py-2 min-w-30"
          >
            Add Device
          </Button>
        </div>
      </div>
    </div>
  );
};

export default WarehousePage;
