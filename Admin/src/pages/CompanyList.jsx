import { useEffect, useState, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import Table from "react-bootstrap/Table";
import Pagination from "react-bootstrap/Pagination";
import axios from "axios";
import { toast } from "react-toastify";
import moment from "moment";
import { Button, Modal } from "react-bootstrap";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import { BASE_URL_USER } from "../API";

function CompanyList() {
  const ITEMS_PER_PAGE = 5;
  const token = localStorage.getItem("token");
  const navigate = useNavigate();

  const [companies, setCompanies] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [showViewModal, setShowViewModal] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  /** 🔹 Format date helper */
  const formattedDate = useCallback(
    (date) => moment(date).format("DD-MM-YYYY | HH:mm"),
    []
  );

  /** 🔹 Fetch companies */
  const getCompanies = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await axios.get(`${BASE_URL_USER}/companies`, {
        headers: { Token: token },
      });
      console.log(res)

      const companiesData = res?.data?.companies || [];
      if (Array.isArray(companiesData)) setCompanies(companiesData);
      else setCompanies([]);
    } catch (error) {
      console.error("Error fetching companies:", error);
      toast.error("Failed to fetch companies");
    } finally {
      setIsLoading(false);
    }
  }, [token]);

  useEffect(() => {
    getCompanies();
  }, [getCompanies]);

  /** 🔹 Filter + paginate */
  const filteredList = companies.filter((company) =>
    company?.name?.toLowerCase().includes(searchQuery.toLowerCase())
  );
  const totalPages = Math.ceil(filteredList.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedList = filteredList.slice(
    startIndex,
    startIndex + ITEMS_PER_PAGE
  );

  return (
    <>
      <div className="container-fluid">
        <Header />
        <div className="row">
          <Sidebar />
          <div className="col-9 main-dash-left">
            <section className="back-dashboard-sec comn-dashboard-page">
              <div className="main-notification-messege">
                <div className="notifi-list d-flex justify-content-between align-items-center">
                  <h6>Company List</h6>

                  <input
                    type="text"
                    placeholder="Search by name"
                    className="form-control w-25"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />

                  <button
                    className="ms-2 add-notification-btn"
                    onClick={() => navigate("/company/create-company")}
                  >
                    + Create Company
                  </button>
                </div>

                <div className="notification-table pt-0">
                  <Table>
                    <thead>
                      <tr className="head-class-td">
                        <th>Sr. No.</th>
                        <th>Company Name</th>
                        <th>Status</th>
                        <th>Created At</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {isLoading ? (
                        <tr>
                          <td colSpan={5} className="text-center">
                            Loading...
                          </td>
                        </tr>
                      ) : paginatedList.length > 0 ? (
                        paginatedList.map((company, index) => (
                          <tr key={company._id}>
                            <td>{startIndex + index + 1}</td>
                            <td>{company.name}</td>
                            <td>
                              {company.active ? (
                                <span className="badge bg-success">Active</span>
                              ) : (
                                <span className="badge bg-danger">
                                  Inactive
                                </span>
                              )}
                            </td>
                            <td>{formattedDate(company.createdAt)}</td>
                            <td>
                              <Link
                                onClick={() => {
                                  setSelectedCompany(company);
                                  setShowViewModal(true);
                                }}
                              >
                                View
                              </Link>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={5} className="text-center">
                            No companies found
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </Table>

                  {filteredList.length > ITEMS_PER_PAGE && (
                    <div className="cstm_pagination text-center">
                      <Pagination>
                        {Array.from({ length: totalPages }).map((_, index) => (
                          <Pagination.Item
                            key={index + 1}
                            active={index + 1 === currentPage}
                            onClick={() => setCurrentPage(index + 1)}
                          >
                            {index + 1}
                          </Pagination.Item>
                        ))}
                      </Pagination>
                    </div>
                  )}
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>

      {/* 🔹 Company Details Modal */}
      <Modal
        show={showViewModal}
        onHide={() => setShowViewModal(false)}
        centered
        size="lg"
      >
        <Modal.Header closeButton className="bg-dark text-white">
          <Modal.Title className="fs-2 fw-bold">🏢 Company Details</Modal.Title>
        </Modal.Header>
        <Modal.Body className="p-4 bg-light">
          {selectedCompany ? (
            <>
              <div className="mb-4 border-bottom pb-3">
                <h3>{selectedCompany.name}</h3>
                <span className="text-muted">
                  Created: {formattedDate(selectedCompany.createdAt)}
                </span>
              </div>

              <div className="row g-4 mb-4">
                {[
                  ["Name", selectedCompany.name],
                  ["Active", selectedCompany.active ? "Yes" : "No"],
                  ["Created At", formattedDate(selectedCompany.createdAt)],
                  ["Updated At", formattedDate(selectedCompany.updatedAt)],
                ].map(([label, value], i) => (
                  <div className="col-md-6" key={i}>
                    <div className="p-3 bg-white rounded shadow-sm border">
                      <h6 className="text-secondary fw-bold mb-1">{label}</h6>
                      <p className="fs-5 mb-0">{value}</p>
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <p>No company data found</p>
          )}
        </Modal.Body>
        <Modal.Footer className="bg-white border-0">
          <Button
            variant="outline-dark"
            size="lg"
            className="px-5 fw-semibold"
            onClick={() => setShowViewModal(false)}
          >
            Close
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
}

export default CompanyList;
