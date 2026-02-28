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

function ServiceList() {
  const ITEMS_PER_PAGE = 5;
  const token = localStorage.getItem("token");
  const navigate = useNavigate();

  const [services, setServices] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedService, setSelectedService] = useState(null);
  const [showViewModal, setShowViewModal] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  /** 🔹 Format date helper */
  const formattedDate = useCallback(
    (date) => moment(date).format("DD-MM-YYYY | HH:mm"),
    []
  );

  /** 🔹 Fetch services */
  const getServices = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await axios.get(`${BASE_URL_USER}/services`, {
        headers: { Token: token },
      });
      console.log(res)

      const serviceData =
        res?.data?.services.services || [];
      if (Array.isArray(serviceData)) setServices(serviceData);
      else setServices([]);
    } catch (error) {
      console.error("Error fetching services:", error);
      toast.error("Failed to fetch services");
    } finally {
      setIsLoading(false);
    }
  }, [token]);

  useEffect(() => {
    getServices();
  }, [getServices]);

  /** 🔹 Filter + Paginate */
  const filteredList = services.filter((service) =>
    service?.name?.toLowerCase().includes(searchQuery.toLowerCase())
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
                  <h6>Service List</h6>

                  <input
                    type="text"
                    placeholder="Search by service name"
                    className="form-control w-25"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />

                  <button
                    className="ms-2 add-notification-btn"
                    onClick={() => navigate("/service/create-service")}
                  >
                    + Create Service
                  </button>
                </div>

                <div className="notification-table pt-0">
                  <Table>
                    <thead>
                      <tr className="head-class-td">
                        <th>Sr. No.</th>
                        <th>Service Name</th>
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
                        paginatedList.map((service, index) => (
                          <tr key={service._id}>
                            <td>{startIndex + index + 1}</td>
                            <td>{service.name}</td>
                            <td>
                              {service.isActive ? (
                                <span className="badge bg-success">Active</span>
                              ) : (
                                <span className="badge bg-danger">
                                  Inactive
                                </span>
                              )}
                            </td>
                            <td>{formattedDate(service.createdAt)}</td>
                            <td>
                              <Link
                                onClick={() => {
                                  setSelectedService(service);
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
                            No services found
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

      {/* 🔹 Service Details Modal */}
      <Modal
        show={showViewModal}
        onHide={() => setShowViewModal(false)}
        centered
        size="lg"
      >
        <Modal.Header closeButton className="bg-dark text-white">
          <Modal.Title className="fs-2 fw-bold">⚙️ Service Details</Modal.Title>
        </Modal.Header>
        <Modal.Body className="p-4 bg-light">
          {selectedService ? (
            <>
              <div className="mb-4 border-bottom pb-3">
                <h3>{selectedService.name}</h3>
                <span className="text-muted">
                  Created: {formattedDate(selectedService.createdAt)}
                </span>
              </div>

              <div className="row g-4 mb-4">
                {[
                  ["Service Name", selectedService.name],
                  ["Active", selectedService.isActive ? "Yes" : "No"],
                  ["Created At", formattedDate(selectedService.createdAt)],
                  ["Updated At", formattedDate(selectedService.updatedAt)],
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
            <p>No service data found</p>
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

export default ServiceList;
