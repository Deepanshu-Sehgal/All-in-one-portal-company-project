import { useEffect, useState, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import Table from "react-bootstrap/Table";
import Pagination from "react-bootstrap/Pagination";
import axios from "axios";
import { toast } from "react-toastify";
import moment from "moment";
import { Button, Modal, Spinner } from "react-bootstrap";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import Select from "react-select";
import { BASE_URL_USER } from "../API";

function ManagerList() {
  const ITEMS_PER_PAGE = 5;
  const token = localStorage.getItem("token");

  const [managers, setManagers] = useState([]);
  const [services, setServices] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [selectedManager, setSelectedManager] = useState(null);
  const [showViewModal, setShowViewModal] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [updatingServices, setUpdatingServices] = useState(false);

  const navigate = useNavigate();

  const formattedDate = useCallback(
    (date) => moment(date).format("DD-MM-YYYY | HH:mm"),
    []
  );

  /** 🔹 Fetch managers */
  const getManagers = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await axios.get(`${BASE_URL_USER}/managers`, {
        headers: { Token: token },
      });

      const managersData = res?.data?.data?.data || res?.data?.data || [];
      if (Array.isArray(managersData)) {
        setManagers(managersData);
        return managersData; // ✅ return fresh data for later use
      } else {
        setManagers([]);
        return [];
      }
    } catch (error) {
      console.error("Error fetching managers:", error);
      toast.error("Failed to fetch managers");
      return [];
    } finally {
      setIsLoading(false);
    }
  }, [token]);

  /** 🔹 Fetch services */
  const getServices = useCallback(async () => {
    try {
      const res = await axios.get(`${BASE_URL_USER}/services`, {
        headers: { Token: token },
      });

      const servicesData = res?.data?.services?.services || [];
      if (Array.isArray(servicesData)) setServices(servicesData);
      else setServices([]);
    } catch (error) {
      console.error("Error fetching services:", error);
      toast.error("Failed to fetch services");
    }
  }, [token]);

  useEffect(() => {
    getManagers();
    getServices();
  }, [getManagers, getServices]);

  /** 🔹 Assign services */
  const handleAssignServices = async (serviceIds) => {
    if (!selectedManager?._id) return;
    setUpdatingServices(true);

    try {
      await axios.post(
        `${BASE_URL_USER}/assign-service`,
        { managerId: selectedManager._id, serviceIds },
        { headers: { Token: token } }
      );

      toast.success("Service(s) assigned successfully ✅");

      // ✅ Fetch fresh list and update modal immediately
      const updatedManagers = await getManagers();
      const updated = updatedManagers.find(
        (m) => m._id === selectedManager._id
      );
      if (updated) setSelectedManager(updated);
    } catch (err) {
      console.error(err);
      toast.error("Failed to assign services");
    } finally {
      setUpdatingServices(false);
    }
  };

  /** 🔹 Remove services */
  const handleRemoveServices = async (serviceIds) => {
    if (!selectedManager?._id) return;
    setUpdatingServices(true);

    try {
      await axios.post(
        `${BASE_URL_USER}/remove-service`,
        { managerId: selectedManager._id, serviceIds },
        { headers: { Token: token } }
      );

      toast.info("Service(s) removed successfully");

      // ✅ Fetch fresh list and update modal immediately
      const updatedManagers = await getManagers();
      const updated = updatedManagers.find(
        (m) => m._id === selectedManager._id
      );
      if (updated) setSelectedManager(updated);
    } catch (err) {
      console.error(err);
      toast.error("Failed to remove services");
    } finally {
      setUpdatingServices(false);
    }
  };

  /** 🔹 Filtered + Paginated */
  const filteredList = managers.filter(
    (manager) =>
      manager?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      manager?.email?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalPages = Math.ceil(filteredList.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedList = filteredList.slice(
    startIndex,
    startIndex + ITEMS_PER_PAGE
  );

  /** 🔹 Convert services to react-select options */
  const serviceOptions = services.map((service) => ({
    value: service._id,
    label: service.name,
  }));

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
                  <h6>Manager List</h6>
                  <input
                    type="text"
                    placeholder="Search by name or email"
                    className="form-control w-25"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                  <button
                    className="ms-2 add-notification-btn"
                    onClick={() => navigate("/manager/create-manager")}
                  >
                    + Create Manager
                  </button>
                </div>

                <div className="notification-table pt-0">
                  <Table>
                    <thead>
                      <tr className="head-class-td">
                        <th>Sr. No.</th>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Company</th>
                        <th>Active</th>
                        <th>Assigned Services</th>
                        {/* <th>Date</th> */}
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {isLoading ? (
                        <tr>
                          <td colSpan={8} className="text-center">
                            Loading...
                          </td>
                        </tr>
                      ) : paginatedList.length > 0 ? (
                        paginatedList.map((manager, index) => (
                          <tr key={manager._id}>
                            <td>{startIndex + index + 1}</td>
                            <td>{manager.name}</td>
                            <td>{manager.email}</td>
                            <td>{manager.company?.name || "—"}</td>
                            <td>
                              {manager.active ? (
                                <span className="badge bg-success">Active</span>
                              ) : (
                                <span className="badge bg-danger">
                                  Inactive
                                </span>
                              )}
                            </td>
                            <td>{manager.assignedServices?.length || 0}</td>
                            {/* <td>{formattedDate(manager.createdAt)}</td> */}
                            <td>
                              <Link
                                onClick={() => {
                                  setSelectedManager(manager);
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
                          <td colSpan={8} className="text-center">
                            No managers found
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

      {/* 🔹 Modal */}
      <Modal
        show={showViewModal}
        onHide={() => setShowViewModal(false)}
        centered
        size="xl"
        scrollable
      >
        <Modal.Header closeButton className="bg-dark text-white">
          <Modal.Title className="fs-2 fw-bold">👨‍💼 Manager Details</Modal.Title>
        </Modal.Header>
        <Modal.Body className="p-4 bg-light">
          {selectedManager ? (
            <>
              <div className="mb-4 border-bottom pb-3">
                <h3>{selectedManager.name}</h3>
                <span className="text-muted">
                  Joined: {formattedDate(selectedManager.createdAt)}
                </span>
              </div>

              <div className="row g-4 mb-4">
                {[
                  ["Email", selectedManager.email],
                  ["Active", selectedManager.active ? "Yes" : "No"],
                  ["Role", selectedManager.role],
                ].map(([label, value], i) => (
                  <div className="col-md-6" key={i}>
                    <div className="p-3 bg-white rounded shadow-sm border">
                      <h6 className="text-secondary fw-bold mb-1">{label}</h6>
                      <p className="fs-5 mb-0">{value}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* ✅ Multi-Select Dropdown */}
              <div className="p-4 bg-white rounded-3 border shadow-sm mb-5">
                <div className="d-flex align-items-center justify-content-between mb-3">
                  <h5 className="fw-bold text-secondary mb-0">
                    Assign Services
                  </h5>
                  {updatingServices && (
                    <Spinner animation="border" size="sm" variant="secondary" />
                  )}
                </div>

                <Select
                  isMulti
                  isDisabled={updatingServices}
                  options={serviceOptions}
                  value={serviceOptions.filter((opt) =>
                    (selectedManager.assignedServices || []).some(
                      (srv) => srv._id === opt.value || srv === opt.value
                    )
                  )}
                  onChange={(selectedOptions) => {
                    const selectedIds = selectedOptions.map((opt) => opt.value);
                    const prevIds = (
                      selectedManager.assignedServices || []
                    ).map((srv) => (typeof srv === "object" ? srv._id : srv));

                    const added = selectedIds.filter(
                      (id) => !prevIds.includes(id)
                    );
                    const removed = prevIds.filter(
                      (id) => !selectedIds.includes(id)
                    );

                    if (added.length > 0) handleAssignServices(added);
                    if (removed.length > 0) handleRemoveServices(removed);
                  }}
                  placeholder={
                    serviceOptions.length > 0
                      ? "Select or remove services..."
                      : "No services available"
                  }
                  classNamePrefix="react-select"
                />
              </div>
            </>
          ) : (
            <p>No data found</p>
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

export default ManagerList;
