import { useEffect, useState } from "react";
import { Button, Form } from "react-bootstrap";
import { Link, useNavigate } from "react-router-dom";
import Header from "../../components/Header";
import Sidebar from "../../components/Sidebar";
import Breadcrumb from "react-bootstrap/Breadcrumb";
import axios from "axios";
import { BASE_URL_USER } from "../../API";
import { toast } from "react-toastify";

const CreateManager = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [companyId, setCompanyId] = useState("");
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  // ✅ Fetch active companies for dropdown
  useEffect(() => {
    const fetchCompanies = async () => {
      try {
        const res = await axios.get(`${BASE_URL_USER}/companies`, {
          headers: { Token: localStorage.getItem("token") },
        });

        console.log(res);

        const data = res?.data?.companies || [];
        const activeCompanies = data.filter((c) => c.active);
        setCompanies(activeCompanies);
      } catch (error) {
        console.error("Error fetching companies:", error);
        toast.error("Failed to fetch companies");
      }
    };

    fetchCompanies();
  }, []);

  // ✅ Submit handler
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!companyId) return toast.error("Please select a company");

    const payload = {
      name,
      email,
      password,
      company: companyId, // 👈 send the ID, not name
    };

    try {
      setLoading(true);
      const response = await axios.post(
        `${BASE_URL_USER}/sign-up`,
        payload,
        {
          headers: { Token: localStorage.getItem("token") },
        }
      );

      toast.success("Manager created successfully!");
      navigate("/manager-list");
    } catch (error) {
      console.error("Error creating manager:", error);
      toast.error(
        error.response?.data?.message || "Failed to create manager. Try again."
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
            <Breadcrumb.Item linkAs={Link} linkProps={{ to: "/manager" }}>
              Manager Management
            </Breadcrumb.Item>
            <Breadcrumb.Item active href="#">
              Create Manager
            </Breadcrumb.Item>
          </Breadcrumb>

          <section>
            <div className="row">
              <div className="col-12">
                <div className="comn-back-white">
                  <h3 className="heading-view-med">Create New Manager</h3>

                  <form onSubmit={handleSubmit}>
                    <Form.Group className="comn-class-inputs">
                      <Form.Label>Full Name</Form.Label>
                      <Form.Control
                        type="text"
                        placeholder="Enter full name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                      />
                    </Form.Group>

                    <Form.Group className="comn-class-inputs">
                      <Form.Label>Email</Form.Label>
                      <Form.Control
                        type="email"
                        placeholder="Enter email address"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                      />
                    </Form.Group>

                    <Form.Group className="comn-class-inputs">
                      <Form.Label>Password</Form.Label>
                      <Form.Control
                        type="password"
                        placeholder="Enter password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                      />
                    </Form.Group>

                    <Form.Group className="comn-class-inputs">
                      <Form.Label>Select Company</Form.Label>
                      <Form.Select
                        value={companyId}
                        onChange={(e) => setCompanyId(e.target.value)}
                        required
                      >
                        <option value="">Select a company</option>
                        {companies.map((comp) => (
                          <option key={comp._id} value={comp._id}>
                            {comp.name}
                          </option>
                        ))}
                      </Form.Select>
                    </Form.Group>

                    <Button
                      className="comn-btn-pair"
                      type="submit"
                      disabled={loading}
                    >
                      {loading ? "Creating..." : "Create Manager"}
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

export default CreateManager;
