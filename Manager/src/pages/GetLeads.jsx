// src/pages/GetLeads.jsx
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Table from "react-bootstrap/Table";
import Pagination from "react-bootstrap/Pagination";
import axios from "axios";
import { toast } from "react-toastify";
import moment from "moment";
import { Button, Modal } from "react-bootstrap";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import { BASE_URL_USER, GET_LEADS } from "../API";

function GetLeads() {
  const ITEMS_PER_PAGE = 5;
  const [leads, setLeads] = useState([]);
  const [filteredList, setFilteredList] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [selectedLead, setSelectedLead] = useState(null);
  const [showViewModal, setShowViewModal] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const token = localStorage.getItem("token");

  const formattedDate = (date) => moment(date).format("DD-MM-YYYY | HH:mm");

  // 🔹 Fetch all leads
  useEffect(() => {
    getLeads();
  }, [currentPage]);

  // 🔹 Search filtering
  useEffect(() => {
    filterList(searchQuery);
  }, [searchQuery]);

  const getLeads = async () => {
    setIsLoading(true);
    try {
      const res = await axios.get(`${BASE_URL_USER}${GET_LEADS}`, {
        headers: { Token: token },
      });
      console.log(res);

      if (res.status === 200 && Array.isArray(res.data.data.forms)) {
        const data = res.data.data.forms;
        setLeads(data);
        const totalCount = data.length;
        setTotalPages(Math.ceil(totalCount / ITEMS_PER_PAGE));

        const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
        setFilteredList(data.slice(startIndex, startIndex + ITEMS_PER_PAGE));
      } else {
        toast.error("No leads found");
      }
    } catch (error) {
      console.error("Error fetching leads:", error);
      toast.error("Failed to fetch leads");
    } finally {
      setIsLoading(false);
    }
  };

  const filterList = (query) => {
    if (query === "") {
      setFilteredList(
        leads.slice(
          (currentPage - 1) * ITEMS_PER_PAGE,
          currentPage * ITEMS_PER_PAGE
        )
      );
    } else {
      const filtered = leads.filter(
        (lead) =>
          lead?.name?.toLowerCase().includes(query.toLowerCase()) ||
          lead?.email?.toLowerCase().includes(query.toLowerCase())
      );
      setFilteredList(filtered.slice(0, ITEMS_PER_PAGE));
    }
  };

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
                  <h6>Leads</h6>
                  <input
                    type="text"
                    placeholder="Search by name or email"
                    className="form-control w-25"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>

                <div className="notification-table pt-0">
                  <Table>
                    <thead>
                      <tr className="head-class-td">
                        <th>Sr. No.</th>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Contact</th>
                        <th>Service Required</th>
                        <th>Date</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredList?.length > 0 ? (
                        filteredList.map((lead, index) => (
                          <tr key={lead._id}>
                            <td>
                              {(currentPage - 1) * ITEMS_PER_PAGE + index + 1}
                            </td>
                            <td>{lead?.name}</td>
                            <td>{lead?.email}</td>
                            <td>{lead?.contact}</td>
                            <td>{lead?.serviceRequired.name || "—"}</td>
                            <td>{formattedDate(lead?.createdAt)}</td>
                            <td>
                              <Button
                                size="sm"
                                variant="info"
                                className="px-3 fw-semibold text-white"
                                onClick={() => {
                                  setShowViewModal(true);
                                  setSelectedLead(lead);
                                }}
                              >
                                View
                              </Button>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={8} className="text-center">
                            No leads found
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </Table>

                  {filteredList?.length > 0 && (
                    <div className="cstm_pagination text-center">
                      <Pagination>
                        <Pagination.First
                          onClick={() => setCurrentPage(1)}
                          disabled={currentPage === 1}
                        />
                        <Pagination.Prev
                          onClick={() =>
                            setCurrentPage(Math.max(currentPage - 1, 1))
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
                            setCurrentPage(
                              Math.min(currentPage + 1, totalPages)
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
      {/* 🔹 View Lead Modal */}
      <Modal
        show={showViewModal}
        onHide={() => setShowViewModal(false)}
        centered
        size="xl"
        scrollable
        className="comm_modal cst_inner_wid_modal"
      >
        {/* HEADER */}
        <Modal.Header
          closeButton
          className="bg-dark text-white border-0 d-flex align-items-center justify-content-between"
        >
          <Modal.Title className="fs-2 fw-bold">🧾 Lead Details</Modal.Title>
        </Modal.Header>

        {/* BODY */}
        <Modal.Body className="p-4 bg-light">
          {selectedLead ? (
            <div className="container-fluid">
              {/* HEADER SECTION */}
              <div className="mb-4 pb-3 border-bottom">
                <h3
                  className="fw-bold mb-1 text-dark"
                  style={{ fontSize: "20px" }}
                >
                  {selectedLead.name}
                </h3>

                <span className="text-muted" style={{ fontSize: "15px" }}>
                  Created On: {formattedDate(selectedLead.createdAt)}
                </span>
              </div>

              {/* DETAILS GRID */}
              <div className="row g-4">
                {[
                  ["Email", selectedLead.email],
                  ["Contact", selectedLead.contact],
                  [
                    "Service Required",
                    selectedLead?.serviceRequired?.name || "—",
                  ],
                  [
                    "Consent to Contact",
                    selectedLead?.consentToContact ? "Yes" : "No",
                  ],
                ].map(([label, value], i) => (
                  <div className="col-md-6" key={i}>
                    <div className="p-3 rounded-3 bg-white shadow-sm border">
                      {/* Sub-heading */}
                      <h6
                        className="fw-bold text-secondary mb-1"
                        style={{ fontSize: "15px" }}
                      >
                        {label}
                      </h6>

                      {/* Value text */}
                      <p
                        className="mb-0 text-dark text-break"
                        style={{ fontSize: "15px", lineHeight: "1.4" }}
                      >
                        {value}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* MESSAGE SECTION */}
              <div className="mt-4">
                <div className="p-4 rounded-3 bg-white shadow-sm border">
                  {/* Section heading */}
                  <h5
                    className="fw-bold text-secondary mb-2"
                    style={{ fontSize: "16px" }}
                  >
                    Message
                  </h5>

                  {/* Message body */}
                  <p
                    className="mb-0 text-dark text-break"
                    style={{
                      fontSize: "15px",
                      whiteSpace: "pre-wrap",
                      lineHeight: "1.5",
                      wordBreak: "break-word",
                    }}
                  >
                    {selectedLead.message || "No message provided"}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <p className="text-center fs-4 text-muted">No data found</p>
          )}
        </Modal.Body>

        {/* FOOTER */}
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

export default GetLeads;
