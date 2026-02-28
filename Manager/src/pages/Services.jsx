// src/pages/Services.jsx
import { useState, useEffect } from "react";
import Table from "react-bootstrap/Table";
import Pagination from "react-bootstrap/Pagination";
import { Button, Spinner, Modal } from "react-bootstrap";
import axios from "axios";
import { toast } from "react-toastify";

import Header from "../components/Header";
import Sidebar from "../components/Sidebar";

import { BASE_URL_USER, GET_ALL_SERVICES } from "../API";
import CreateService from "./CreateService";
import EditService from "./EditService";

export default function Services() {
  const token = localStorage.getItem("token");
  const ITEMS_PER_PAGE = 5;

  const [services, setServices] = useState([]);
  const [filteredList, setFilteredList] = useState([]);
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [loadingList, setLoadingList] = useState(false);

  const [createModal, setCreateModal] = useState(false);
  const [editModal, setEditModal] = useState(false);
  const [viewModal, setViewModal] = useState(false);
  const [deleteModal, setDeleteModal] = useState(false);

  const [selectedItem, setSelectedItem] = useState(null);
  const [refresh, setRefresh] = useState(false);

  // ================= FETCH ALL =================
  const fetchAllServices = async () => {
    setLoadingList(true);
    try {
      const res = await axios.get(`${BASE_URL_USER}${GET_ALL_SERVICES}`);
      const list = res?.data?.data || [];

      setServices(list);
      setTotalPages(Math.max(1, Math.ceil(list.length / ITEMS_PER_PAGE)));

      const start = (currentPage - 1) * ITEMS_PER_PAGE;
      setFilteredList(list.slice(start, start + ITEMS_PER_PAGE));
    } catch {
      toast.error("Failed to load services");
    } finally {
      setLoadingList(false);
    }
  };

  useEffect(() => {
    fetchAllServices();
  }, [currentPage, refresh]);

  // ================= SEARCH =================
  useEffect(() => {
    let allSubs = [];

    services.forEach((srv) => {
      srv.subServices?.forEach((sub) => {
        allSubs.push({
          ...sub,
          mainSlug: srv.slug,
        });
      });
    });

    if (search.trim()) {
      allSubs = allSubs.filter((sub) =>
        sub.slug.toLowerCase().includes(search.toLowerCase()),
      );
    }

    setTotalPages(Math.max(1, Math.ceil(allSubs.length / ITEMS_PER_PAGE)));

    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    setFilteredList(allSubs.slice(start, start + ITEMS_PER_PAGE));
  }, [search, services, currentPage]);

  // ================= FETCH SUBSERVICE =================
  const fetchSubService = async (slug, action) => {
    try {
      const res = await axios.get(`${BASE_URL_USER}/subservice/slug/${slug}`, {
        headers: { Token: token },
      });

      if (res?.data?.data) {
        setSelectedItem(res.data.data);

        if (action === "edit") setEditModal(true);
        if (action === "view") setViewModal(true);
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to load subservice");
    }
  };

  // ================= DELETE =================
  const handleDelete = async () => {
    try {
      await axios.delete(`${BASE_URL_USER}/subservice/${selectedItem._id}`, {
        headers: { Token: token },
      });

      toast.success("Subservice deleted successfully");
      setDeleteModal(false);
      setRefresh((r) => !r);
    } catch (err) {
      toast.error(err?.response?.data?.message || "Delete failed");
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
                {/* HEADER */}
                <div className="d-flex justify-content-between mb-3">
                  <h6>SubServices</h6>

                  <div className="d-flex gap-3">
                    <Button variant="dark" onClick={() => setCreateModal(true)}>
                      + Create Service
                    </Button>

                    <input
                      type="text"
                      placeholder="Search Subservice"
                      className="form-control"
                      value={search}
                      onChange={(e) => {
                        setCurrentPage(1);
                        setSearch(e.target.value);
                      }}
                    />
                  </div>
                </div>

                {loadingList ? (
                  <div className="text-center py-5">
                    <Spinner animation="border" />
                  </div>
                ) : (
                  <Table bordered>
                    <thead>
                      <tr>
                        <th>Main Service</th>
                        <th>Sub Service</th>
                        <th>Active</th>
                        <th>Action</th>
                      </tr>
                    </thead>

                    <tbody>
                      {filteredList.length > 0 ? (
                        filteredList.map((sub) => (
                          <tr key={sub._id}>
                            <td>{sub.mainSlug}</td>
                            <td>{sub.slug}</td>
                            <td>{sub.active ? "Yes" : "No"}</td>
                            <td>
                              <div className="d-flex gap-2">
                                <Button
                                  size="sm"
                                  variant="primary"
                                  onClick={() =>
                                    fetchSubService(sub.slug, "edit")
                                  }
                                >
                                  Edit
                                </Button>

                                <Button
                                  size="sm"
                                  variant="info"
                                  onClick={() =>
                                    fetchSubService(sub.slug, "view")
                                  }
                                >
                                  View
                                </Button>

                                <Button
                                  size="sm"
                                  variant="danger"
                                  onClick={() => {
                                    setSelectedItem(sub);
                                    setDeleteModal(true);
                                  }}
                                >
                                  Delete
                                </Button>
                              </div>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={4} className="text-center">
                            No subservices found
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </Table>
                )}

                {totalPages > 1 && (
                  <Pagination className="justify-content-center">
                    {Array.from({ length: totalPages }).map((_, i) => (
                      <Pagination.Item
                        key={i}
                        active={i + 1 === currentPage}
                        onClick={() => setCurrentPage(i + 1)}
                      >
                        {i + 1}
                      </Pagination.Item>
                    ))}
                  </Pagination>
                )}
              </div>
            </section>
          </div>
        </div>
      </div>

      {/* CREATE */}
      <CreateService
        show={createModal}
        onHide={() => setCreateModal(false)}
        onCreated={() => setRefresh((r) => !r)}
      />

      {/* EDIT */}
      <EditService
        show={editModal}
        onHide={() => setEditModal(false)}
        service={selectedItem}
        onUpdated={() => setRefresh((r) => !r)}
      />

      {/* VIEW MODAL */}
      <Modal show={viewModal} onHide={() => setViewModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Subservice Details</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p>
            <strong>Slug:</strong> {selectedItem?.slug}
          </p>
          <p>
            <strong>Status:</strong>{" "}
            {selectedItem?.active ? "Active" : "Inactive"}
          </p>
        </Modal.Body>
      </Modal>

      {/* DELETE MODAL */}
      <Modal show={deleteModal} onHide={() => setDeleteModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Confirm Delete</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          Are you sure you want to delete <strong>{selectedItem?.slug}</strong>?
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setDeleteModal(false)}>
            Cancel
          </Button>
          <Button variant="danger" onClick={handleDelete}>
            Delete
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
}
