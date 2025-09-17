'use client';
import FileInput from "@/components/common/form/FileInput";
import RichTextInput from "@/components/common/form/RichTextInput";
import SelectInput from "@/components/common/form/SelectInput";
import TextAreaInput from "@/components/common/form/TextAreaInput";
import TextInput from "@/components/common/form/TextInput";
import { Button } from "antd";
import { Form, Formik } from "formik";

const WarehousePage = () => {
    return (
        <div className="w-full bg-gray-100 rounded-xl p-4">
            <h4 className="text-green-600 font-semibold border-b-2 border-green-600 inline-block">
                Add new
            </h4>
            <div className="min-h-full w-full bg-white rounded-xl px-4 py-2 my-2">
                {/* For Basic Information */}
                <div>
                    <div className="flex items-center gap-2 my-4 ">
                        <h3 className="whitespace-nowrap me-2">Basic Information</h3>
                        <div className="flex-1 border-t border-dotted border-gray-400"></div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <Formik initialValues={{ name: '' }} onSubmit={values => console.log('Submitted:', values)}>
                            <Form>
                                <TextInput name="name" label="Name:" required />
                            </Form>
                        </Formik>
                        <Formik initialValues={{ name: '' }} onSubmit={values => console.log('Submitted:', values)}>
                            <Form>
                                <TextInput name="warehouseCode" label="Warehouse Code:" disabled />
                            </Form>
                        </Formik>
                        <Formik initialValues={{ name: '' }} onSubmit={values => console.log('Submitted:', values)}>
                            <Form>
                                <TextInput name="type" label="Type:" required />
                            </Form>
                        </Formik>
                    </div>
                </div>
                {/* For Address */}
                <div>
                    <div className="flex items-center gap-2 my-4">
                        <h3 className="whitespace-nowrap me-2">Address</h3>
                        <div className="flex-1 border-t border-dotted border-gray-400"></div>
                    </div>
                    <div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <Formik initialValues={{ name: '' }} onSubmit={values => console.log('Submitted:', values)}>
                                <Form>
                                    <SelectInput
                                        name="state"
                                        label="State"
                                        required
                                        options={[
                                            { label: 'Haryana', value: true },
                                            { label: 'Uttar Pradesh', value: false },
                                            { label: 'Gujarat', value: false },
                                            { label: 'Punjab', value: false },
                                        ]}
                                    />
                                </Form>
                            </Formik>
                            <Formik initialValues={{ name: '' }} onSubmit={values => console.log('Submitted:', values)}>
                                <Form>
                                    <SelectInput
                                        name="commissionary"
                                        label="Commissionary"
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
                            <Formik initialValues={{ name: '' }} onSubmit={values => console.log('Submitted:', values)}>
                                <Form>
                                    <SelectInput
                                        name="district"
                                        label="District"
                                        required
                                        options={[
                                            { label: 'H', value: true },
                                            { label: 'I', value: false },
                                            { label: 'J', value: false },
                                            { label: 'K', value: false },
                                        ]}
                                    />
                                </Form>
                            </Formik>
                        </div>
                        <div className="my-2">
                            <Formik initialValues={{ name: '' }} onSubmit={values => console.log('Submitted:', values)}>
                                <Form>
                                    <TextAreaInput
                                        name="address"
                                        label="Address:"
                                        required={true}
                                    />
                                </Form>
                            </Formik>
                        </div>
                        <div className="my-2">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <Formik initialValues={{ name: '' }} onSubmit={values => console.log('Submitted:', values)}>
                                    <Form>
                                        <TextInput name="pinCode" label="Pin Code:" required />
                                    </Form>
                                </Formik>
                                <Formik initialValues={{ name: '' }} onSubmit={values => console.log('Submitted:', values)}>
                                    <Form>
                                        <TextInput name="latitude" label="Latitude:" />
                                    </Form>
                                </Formik>
                                <Formik initialValues={{ name: '' }} onSubmit={values => console.log('Submitted:', values)}>
                                    <Form>
                                        <TextInput name="longitude" label="Longitude:" required />
                                    </Form>
                                </Formik>
                            </div>
                        </div>
                        <div className="my-2">
                            <Formik initialValues={{ name: '' }} onSubmit={values => console.log('Submitted:', values)}>
                                <Form>
                                    <FileInput name="whImageAndVideo" label="WH Image & Video:" accept="image/*,video/*" multiple />
                                </Form>
                            </Formik>
                        </div>
                        <div className="my-2">
                            <Formik initialValues={{ name: '' }} onSubmit={values => console.log('Submitted:', values)}>
                                <Form>
                                    <RichTextInput name="aboutWarehouse" label="About Warehouse:" placeholder="Write something here..." />
                                </Form>
                            </Formik>
                        </div>
                    </div>
                </div>
                {/* For Other Details */}
                <div>
                    <div className="flex items-center gap-2 my-4 ">
                        <h3 className="whitespace-nowrap me-2">Other Details</h3>
                        <div className="flex-1 border-t border-dotted border-gray-400"></div>
                    </div>
                    <div>
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 my-2">
                            <Formik initialValues={{ name: '' }} onSubmit={values => console.log('Submitted:', values)}>
                                <Form>
                                    <TextInput name="landArea" label="Land Area (Sq Meters):" required />
                                </Form>
                            </Formik>
                            <Formik initialValues={{ name: '' }} onSubmit={values => console.log('Submitted:', values)}>
                                <Form>
                                    <TextInput name="warehouseLength" label="Warehouse Length (Meters):" />
                                </Form>
                            </Formik>
                            <Formik initialValues={{ name: '' }} onSubmit={values => console.log('Submitted:', values)}>
                                <Form>
                                    <TextInput name="width" label="Width (Meters):" required />
                                </Form>
                            </Formik>
                            <Formik initialValues={{ name: '' }} onSubmit={values => console.log('Submitted:', values)}>
                                <Form>
                                    <TextInput name="height" label="Height of the Warehouse (Meters):" required />
                                </Form>
                            </Formik>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 my-2">
                            <Formik initialValues={{ name: '' }} onSubmit={values => console.log('Submitted:', values)}>
                                <Form>
                                    <TextInput name="maximumCapacity" label="Maximum Capacity of Bags:" required />
                                </Form>
                            </Formik>
                            <Formik initialValues={{ name: '' }} onSubmit={values => console.log('Submitted:', values)}>
                                <Form>
                                    <TextInput name="currentCapacity" label="Bag Capacity (Current):" required />
                                </Form>
                            </Formik>
                            <Formik initialValues={{ name: '' }} onSubmit={values => console.log('Submitted:', values)}>
                                <Form>
                                    <TextInput name="storageCapacity" label="Storage Capacity (MT):" required />
                                </Form>
                            </Formik>
                        </div>
                    </div>
                </div>
                {/* Submit Button */}
                <div className="flex justify-end my-4">
                    <Button
                        type="primary"
                        className="!bg-[#006400] hover:!bg-[#00363D] !border-none !shadow-sm px-6 py-2 min-w-30"
                    >
                        Submit
                    </Button>
                </div>
            </div>

        </div >
    );
}

export default WarehousePage;