import { useEffect, useState, useMemo, useCallback } from "react";
import { Link } from "react-router-dom";
import Table from "react-bootstrap/Table";
import Pagination from "react-bootstrap/Pagination";
import axios from "axios";
import { toast } from "react-toastify";
import moment from "moment";
import { Button, Modal } from "react-bootstrap";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import { BASE_URL_USER } from "../API";

function UserFormManagement() {
  const ITEMS_PER_PAGE = 5;
  const token = localStorage.getItem("token");

  const [forms, setForms] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [selectedForm, setSelectedForm] = useState(null);
  const [showViewModal, setShowViewModal] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  const formattedDate = useCallback(
    (date) => moment(date).format("DD-MM-YYYY | HH:mm"),
    []
  );

  /** 🔹 Fetch user forms (only USER role) */
  const getUserForms = useCallback(async () => {
    setIsLoading(true);
    try {
      const { data, status } = await axios.get(`${BASE_URL_USER}/user-form`, {
        headers: { Token: token },
      });

      if (status === 200) {
        const allForms = data?.data?.forms || [];
        const userForms = allForms.filter((form) => form.role === "USER");

        setForms(userForms);
      } else {
        toast.error("No user forms found");
      }
    } catch (error) {
      console.error("Error fetching forms:", error);
      toast.error("Failed to fetch user forms");
    } finally {
      setIsLoading(false);
    }
  }, [token]);

  /** 🔹 Initial fetch */
  useEffect(() => {
    getUserForms();
  }, [getUserForms]);

  /** 🔹 Filtered + Paginated list (memoized for performance) */
  const filteredList = useMemo(() => {
    const filtered = forms.filter(
      (form) =>
        form?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        form?.email?.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return filtered.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [forms, searchQuery, currentPage]);

  /** 🔹 Total pages */
  const totalPages = useMemo(
    () => Math.ceil(forms.length / ITEMS_PER_PAGE),
    [forms]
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
                {/* 🔹 Header */}
                <div className="notifi-list d-flex justify-content-between align-items-center">
                  <h6>User Forms</h6>
                  <input
                    type="text"
                    placeholder="Search by name or email"
                    className="form-control w-25"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>

                {/* 🔹 Table */}
                <div className="notification-table pt-0">
                  <Table>
                    <thead>
                      <tr className="head-class-td">
                        <th>Sr. No.</th>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Contact</th>
                        <th>Service</th>
                        <th>Date</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {isLoading ? (
                        <tr>
                          <td colSpan={7} className="text-center">
                            Loading...
                          </td>
                        </tr>
                      ) : filteredList.length > 0 ? (
                        filteredList.map((form, index) => (
                          <tr key={form._id}>
                            <td>
                              {(currentPage - 1) * ITEMS_PER_PAGE + index + 1}
                            </td>
                            <td>{form.name}</td>
                            <td>{form.email}</td>
                            <td>{form.contact}</td>
                            <td>{form?.serviceRequired?.name || "—"}</td>
                            <td>{formattedDate(form.createdAt)}</td>
                            <td>
                              <Link
                                onClick={() => {
                                  setSelectedForm(form);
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
                          <td colSpan={7} className="text-center">
                            No user forms found
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </Table>

                  {/* 🔹 Pagination */}
                  {forms.length > ITEMS_PER_PAGE && (
                    <div className="cstm_pagination text-center">
                      <Pagination>
                        <Pagination.First
                          onClick={() => setCurrentPage(1)}
                          disabled={currentPage === 1}
                        />
                        <Pagination.Prev
                          onClick={() =>
                            setCurrentPage((prev) => Math.max(prev - 1, 1))
                          }
                          disabled={currentPage === 1}
                        />
                        {Array.from({ length: totalPages }).map((_, index) => (
                          <Pagination.Item
                            key={index + 1}
                            active={index + 1 === currentPage}
                            onClick={() => setCurrentPage(index + 1)}
                          >
                            {index + 1}
                          </Pagination.Item>
                        ))}
                        <Pagination.Next
                          onClick={() =>
                            setCurrentPage((prev) =>
                              Math.min(prev + 1, totalPages)
                            )
                          }
                          disabled={currentPage === totalPages}
                        />
                        <Pagination.Last
                          onClick={() => setCurrentPage(totalPages)}
                          disabled={currentPage === totalPages}
                        />
                      </Pagination>
                    </div>
                  )}
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>

      {/* 🔹 View Modal */}
      <Modal
        show={showViewModal}
        onHide={() => setShowViewModal(false)}
        centered
        size="xl"
        scrollable
        className="comm_modal cst_inner_wid_modal"
      >
        <Modal.Header
          closeButton
          className="bg-dark text-white border-0 d-flex align-items-center justify-content-between"
        >
          <Modal.Title className="fs-2 fw-bold">🧾 Form Details</Modal.Title>
        </Modal.Header>

        <Modal.Body className="p-4 bg-light">
          {selectedForm ? (
            <div className="container-fluid">
              {/* Header Section */}
              <div className="mb-4 pb-3 border-bottom">
                <h3 className="fw-semibold mb-1 text-dark">
                  {selectedForm.name}
                </h3>
                <span className="text-muted">
                  Submitted on: {formattedDate(selectedForm.createdAt)}
                </span>
              </div>

              {/* Details Grid */}
              <div className="row g-4">
                {[
                  ["Email", selectedForm.email],
                  ["Contact", selectedForm.contact],
                  // ["Company Name", selectedForm.companyName || "—"],
                  // ["Website", selectedForm.website || "—"],
                  [
                    "Service Required",
                    selectedForm?.serviceRequired?.name || "—",
                  ],
                  ["Role", selectedForm.role],
                ].map(([label, value], i) => (
                  <div className="col-md-6" key={i}>
                    <div className="p-3 rounded-3 bg-white shadow-sm border">
                      <h6 className="fw-bold text-secondary mb-1">{label}</h6>
                      <p className="mb-0 text-dark fs-5 text-break">{value}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Full-width Message Section */}
              <div className="mt-4">
                <div className="p-4 rounded-3 bg-white shadow-sm border">
                  <h5 className="fw-bold text-secondary mb-2">Message</h5>
                  <p
                    className="mb-0 text-dark fs-5 text-break"
                    style={{
                      whiteSpace: "pre-wrap",
                      lineHeight: "1.6",
                      wordBreak: "break-word",
                    }}
                  >
                    {selectedForm.message || "No message provided"}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <p className="text-center fs-4 text-muted">No data found</p>
          )}
        </Modal.Body>

        <Modal.Footer className="border-0 bg-white p-3 d-flex justify-content-end">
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

export default UserFormManagement;
