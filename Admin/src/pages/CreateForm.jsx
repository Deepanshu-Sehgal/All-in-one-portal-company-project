import { useState, useEffect } from "react";
import { Button, Form } from "react-bootstrap";
import { Link, useNavigate } from "react-router-dom";
import Breadcrumb from "react-bootstrap/Breadcrumb";
import axios from "axios";
import { toast } from "react-toastify";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import { BASE_URL_USER } from "../API";

const CreateForm = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    contact: "",
    companyName: "",
    website: "",
    serviceRequired: "",
    serviceProvided: "",
    message: "",
    consentToContact: false,
    role: "",
  });

  const [loading, setLoading] = useState(false);
  const [services, setServices] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await axios.get(`${BASE_URL_USER}/view-profile`, {
          headers: { Token: localStorage.getItem("token") },
        });

        if (res.data && res.data.data) {
          const user = res.data.data;
          setFormData((prev) => ({
            ...prev,
            name: user.name || "",
            email: user.email || "",
            contact: user.contact || "",
            companyName: user.companyName || "",
            website: user.website || "",
            role: user.role || "",
          }));
        }
      } catch (error) {
        console.error("Error fetching profile:", error);
        toast.error("Failed to load profile data.");
      }
    };

    fetchProfile();
  }, []);


  useEffect(() => {
    const fetchServices = async () => {
      try {
        const res = await axios.get(`${BASE_URL_USER}/services`, {
          headers: { Token: localStorage.getItem("token") },
        });

        if (res.data && res.data.services) {
          setServices(res.data.services);
        } else {
          toast.error("No services found.");
        }
      } catch (error) {
        console.error("Error fetching services:", error);
        toast.error("Failed to load services list.");
      }
    };

    fetchServices();
  }, []);


  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === "checkbox" ? checked : value,
    });
  };

  
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // build correct payload
      const payload =
        formData.role === "AGENCY"
          ? {
              ...formData,
              serviceProvided: formData.serviceProvided,
            }
          : {
              ...formData,
              serviceRequired: formData.serviceRequired,
            };

      // remove the unused field
      if (formData.role === "AGENCY") {
        delete payload.serviceRequired;
      } else {
        delete payload.serviceProvided;
      }

      await axios.post(`${BASE_URL_USER}/user-form`, payload, {
        headers: { Token: localStorage.getItem("token") },
      });

      toast.success("Form Submitted Successfully!");
      setFormData({
        name: "",
        email: "",
        contact: "",
        companyName: "",
        website: "",
        serviceRequired: "",
        serviceProvided: "",
        message: "",
        consentToContact: false,
        role: formData.role,
      });

      navigate("/services");
    } catch (error) {
      console.error("Error creating form:", error);
      toast.error(
        error.response?.data?.message ||
          "Failed to submit form. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container-fluid">
      <Header />
      <div className="row">
        <Sidebar />
        <div className="col-9 main-dash-left">
          <Breadcrumb
            className="cstm_bredcrumb"
            listProps={{ className: "breadcrumb-custom-separator" }}
          >
            <Breadcrumb.Item linkAs={Link} linkProps={{ to: "/forms" }}>
              Form Management
            </Breadcrumb.Item>
            <Breadcrumb.Item active href="#">
              Create Form
            </Breadcrumb.Item>
          </Breadcrumb>

          <section>
            <div className="row">
              <div className="col-12">
                <div className="comn-back-white">
                  <h3 className="heading-view-med">Create New Form</h3>

                  <form onSubmit={handleSubmit}>
                    {/* Row 1: Name + Email */}
                    <div className="row">
                      <div className="col-md-6">
                        <Form.Group className="comn-class-inputs">
                          <Form.Label>Name</Form.Label>
                          <Form.Control
                            type="text"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            disabled
                          />
                        </Form.Group>
                      </div>

                      <div className="col-md-6">
                        <Form.Group className="comn-class-inputs">
                          <Form.Label>Email</Form.Label>
                          <Form.Control
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            disabled
                          />
                        </Form.Group>
                      </div>
                    </div>

                    {/* Row 2: Contact + Role */}
                    <div className="row">
                      <div className="col-md-6">
                        <Form.Group className="comn-class-inputs">
                          <Form.Label>Contact Number</Form.Label>
                          <Form.Control
                            type="text"
                            name="contact"
                            value={formData.contact}
                            onChange={handleChange}
                            required
                          />
                        </Form.Group>
                      </div>

                      <div className="col-md-6">
                        <Form.Group className="comn-class-inputs">
                          <Form.Label>Role</Form.Label>
                          <Form.Select
                            name="role"
                            value={formData.role}
                            onChange={handleChange}
                            disabled
                          >
                            <option value="">Select Role</option>
                            <option value="USER">User</option>
                            <option value="AGENCY">Agency</option>
                          </Form.Select>
                        </Form.Group>
                      </div>
                    </div>

                    {/* Company + Website (only for Agency) */}
                    {formData.role === "AGENCY" && (
                      <div className="row">
                        <div className="col-md-6">
                          <Form.Group className="comn-class-inputs">
                            <Form.Label>Company Name</Form.Label>
                            <Form.Control
                              type="text"
                              name="companyName"
                              value={formData.companyName}
                              onChange={handleChange}
                              disabled
                            />
                          </Form.Group>
                        </div>

                        <div className="col-md-6">
                          <Form.Group className="comn-class-inputs">
                            <Form.Label>Website</Form.Label>
                            <Form.Control
                              type="text"
                              name="website"
                              value={formData.website}
                              onChange={handleChange}
                              disabled
                            />
                          </Form.Group>
                        </div>
                      </div>
                    )}

                    {/* ✅ Conditional Service Input */}
                    {formData.role === "AGENCY" ? (
                      <Form.Group className="comn-class-inputs">
                        <Form.Label>Service Provided</Form.Label>
                        <Form.Control
                          type="text"
                          name="serviceProvided"
                          placeholder="Enter service provided"
                          value={formData.serviceProvided}
                          onChange={handleChange}
                          required
                        />
                      </Form.Group>
                    ) : (
                      <Form.Group className="comn-class-inputs">
                        <Form.Label>Service Required</Form.Label>
                        <Form.Select
                          name="serviceRequired"
                          value={formData.serviceRequired}
                          onChange={handleChange}
                          required
                        >
                          <option value="">Select Service</option>
                          {services.map((service) => (
                            <option key={service._id} value={service._id}>
                              {service.title || service.name}
                            </option>
                          ))}
                        </Form.Select>
                      </Form.Group>
                    )}

                    {/* Message */}
                    <Form.Group className="comn-class-inputs">
                      <Form.Label>Message</Form.Label>
                      <Form.Control
                        as="textarea"
                        rows={4}
                        name="message"
                        placeholder="Enter your message"
                        value={formData.message}
                        onChange={handleChange}
                      />
                    </Form.Group>

                    {/* Consent */}
                    <Form.Group className="mt-3">
                      <Form.Check
                        type="checkbox"
                        label="I consent to be contacted"
                        name="consentToContact"
                        checked={formData.consentToContact}
                        onChange={handleChange}
                      />
                    </Form.Group>

                    {/* Submit Button */}
                    <Button
                      className="comn-btn-pair"
                      type="submit"
                      disabled={loading}
                    >
                      {loading ? "Submitting..." : "Submit Form"}
                    </Button>
                  </form>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default CreateForm;
