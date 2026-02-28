import { useState } from "react";
import { Button, Form } from "react-bootstrap";
import { Link, useNavigate } from "react-router-dom";
import Header from "../../components/Header";
import Sidebar from "../../components/Sidebar";
import Breadcrumb from "react-bootstrap/Breadcrumb";
import axios from "axios";
import { BASE_URL_USER } from "../../API";
import { toast } from "react-toastify";

const CreateServices = () => {
  const [name, setName] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);

      const payload = { name, isActive };

      const response = await axios.post(
        `${BASE_URL_USER}/services`,
        payload,
        {
          headers: { Token: localStorage.getItem("token") },
        }
      );

      toast.success("Service Created Successfully!");
      setName("");
      setIsActive(true);
      e.target.reset();

      navigate("/services");
    } catch (error) {
      console.error("Error creating service:", error);
      toast.error(
        error.response?.data?.message ||
          "Failed to create service. Please try again."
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
            <Breadcrumb.Item linkAs={Link} linkProps={{ to: "/services" }}>
              Service Management
            </Breadcrumb.Item>
            <Breadcrumb.Item active href="#">
              Create Service
            </Breadcrumb.Item>
          </Breadcrumb>

          <section>
            <div className="row">
              <div className="col-12">
                <div className="comn-back-white">
                  <h3 className="heading-view-med">Create New Service</h3>

                  <form onSubmit={handleSubmit}>
                    <Form.Group className="comn-class-inputs">
                      <Form.Label>Service Name</Form.Label>
                      <Form.Control
                        type="text"
                        placeholder="Enter service name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                      />
                    </Form.Group>

                    <Form.Group className="comn-class-inputs">
                      <Form.Check
                        type="switch"
                        id="active-switch"
                        label="Active Service"
                        checked={isActive}
                        onChange={() => setIsActive(!isActive)}
                      />
                    </Form.Group>

                    <Button
                      className="comn-btn-pair"
                      type="submit"
                      disabled={loading}
                    >
                      {loading ? "Creating..." : "Create Service"}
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

export default CreateServices;
