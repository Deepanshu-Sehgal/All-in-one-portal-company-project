import { useState } from "react";
import { Button, Form } from "react-bootstrap";
import { Link, useNavigate } from "react-router-dom";
import Header from "../../components/Header";
import Sidebar from "../../components/Sidebar";
import Breadcrumb from "react-bootstrap/Breadcrumb";
import axios from "axios";
import { BASE_URL_USER } from "../../API";
import { toast } from "react-toastify";

const CreateCompany = () => {
  const [name, setName] = useState("");
  const [active, setActive] = useState(true);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      const payload = { name, active };

      const response = await axios.post(
        `${BASE_URL_USER}/companies`,
        payload,
        {
          headers: { Token: localStorage.getItem("token") },
        }
      );

      console.log(response)

      toast.success("Company Created Successfully!");
      setName("");
      setActive(true);
      e.target.reset();

      navigate("/company");
    } catch (error) {
      console.error("Error creating company:", error);
      toast.error(
        error.response?.data?.message ||
          "Failed to create company. Please try again."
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
            <Breadcrumb.Item linkAs={Link} linkProps={{ to: "/company" }}>
              Company Management
            </Breadcrumb.Item>
            <Breadcrumb.Item active href="#">
              Create Company
            </Breadcrumb.Item>
          </Breadcrumb>

          <section>
            <div className="row">
              <div className="col-12">
                <div className="comn-back-white">
                  <h3 className="heading-view-med">Create New Company</h3>

                  <form onSubmit={handleSubmit}>
                    <Form.Group className="comn-class-inputs">
                      <Form.Label>Company Name</Form.Label>
                      <Form.Control
                        type="text"
                        placeholder="Enter company name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                      />
                    </Form.Group>

                    <Form.Group className="comn-class-inputs">
                      <Form.Check
                        type="switch"
                        id="active-switch"
                        label="Active Company"
                        checked={active}
                        onChange={() => setActive(!active)}
                      />
                    </Form.Group>

                    <Button
                      className="comn-btn-pair"
                      type="submit"
                      disabled={loading}
                    >
                      {loading ? "Creating..." : "Create Company"}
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

export default CreateCompany;
