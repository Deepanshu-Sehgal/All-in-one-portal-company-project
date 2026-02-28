// src/pages/CreateCategory.jsx
import React, { useState, useEffect } from "react";
import { Modal, Button, Form } from "react-bootstrap";
import axios from "axios";
import { toast } from "react-toastify";
import { BASE_URL_USER } from "../API";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";

export default function CreateCategory({ show, onHide, onCreated }) {
  const token = localStorage.getItem("token");
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [active, setActive] = useState(true);
  const [categoryDesc, setCategoryDesc] = useState("");
  const [fullServiceHeading, setFullServiceHeading] = useState("");
  const [fullServiceSubHeading, setFullServiceSubHeading] = useState("");
  const [mainDescription, setMainDescription] = useState("");
  const [faqs, setFaqs] = useState([{ question: "", answer: "" }]);
  const [loading, setLoading] = useState(false);

  // slugify helper
  const slugify = (text) =>
    text
      .toString()
      .toLowerCase()
      .trim()
      .replace(/\s+/g, "-")
      .replace(/[^a-z0-9\-]/g, "")
      .replace(/\-+/g, "-");

  // auto-generate slug when title changes
  useEffect(() => {
    setSlug(title ? slugify(title) : "");
  }, [title]);

  const formatSlug = (value) => {
    return value
      .toLowerCase()
      .trim()
      .replace(/\s+/g, "-") // spaces -> -
      .replace(/[^a-z0-9-]/g, "") // special chars remove
      .replace(/-+/g, "-"); // multiple - ko single -
  };

  const handleCreate = async () => {
    if (!title.trim()) {
      toast.error("Category title is required");
      return;
    }
    setLoading(true);

    try {
      const payload = {
        title: title.trim(),
        slug,
        active,
        categoryDesc,
        fullServiceHeading,
        fullServiceSubHeading,
        mainDescription,
        faqs: faqs.filter((f) => f.question.trim() || f.answer.trim()),
      };

      await axios.post(`${BASE_URL_USER}/category-create`, payload, {
        headers: { Token: token },
      });

      toast.success("Category created successfully");
      // reset form
      setTitle("");
      setSlug("");
      setActive(true);
      setCategoryDesc("");
      setFullServiceHeading("");
      setFullServiceSubHeading("");
      setMainDescription("");
      setFaqs([{ question: "", answer: "" }]);
      onCreated?.();
      onHide();
    } catch (err) {
      console.error("Create category error:", err);
      toast.error(
        err?.response?.data?.message ||
          err?.response?.data?.msg ||
          "Failed to create category",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      show={show}
      onHide={onHide}
      centered
      size="lg"
      className="comm_modal cst_inner_wid_modal"
    >
      {/* HEADER — Same UI as Leads modal */}
      <Modal.Header
        closeButton
        className="bg-dark text-white border-0 d-flex align-items-center justify-content-between"
      >
        <Modal.Title className="fs-2 fw-bold">➕ Create Category</Modal.Title>
      </Modal.Header>

      {/* BODY (light grey background + white card UI) */}
      <Modal.Body className="p-4 bg-light">
        <div className="p-4 rounded-3 bg-white shadow-sm border">
          {/* Title Field */}
          <Form.Group className="mb-4">
            <h6 className="fw-bold text-secondary mb-2 fs-4">Category Title</h6>
            <Form.Control
              type="text"
              placeholder="Enter category title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              style={{ fontSize: "14px", height: "45px" }}
            />
          </Form.Group>

          {/* Slug (read-only) */}
          <Form.Group className="mb-4">
            <h6 className="fw-bold text-secondary mb-2 fs-4">Slug</h6>
            <Form.Control
              type="text"
              value={slug}
              readOnly
              disabled
              style={{
                fontSize: "16px",
                height: "45px",
                background: "#f8f9fa",
              }}
            />
          </Form.Group>

          {/* Status Dropdown */}
          <Form.Group className="mb-4">
            <h6 className="fw-bold text-secondary mb-2 fs-4">Status</h6>
            <Form.Select
              value={active}
              onChange={(e) => setActive(e.target.value === "true")}
              style={{ fontSize: "14px", height: "45px" }}
            >
              <option value="true">Active</option>
              <option value="false">Inactive</option>
            </Form.Select>
          </Form.Group>

          {/* categoryDesc */}
          <Form.Group className="mb-4">
            <h6 className="fw-bold text-secondary mb-2 fs-4">
              Category Description
            </h6>
            <Form.Control
              as="textarea"
              rows={2}
              placeholder="Short description"
              style={{ fontSize: "14px", height: "45px" }}
              value={categoryDesc}
              onChange={(e) => setCategoryDesc(e.target.value)}
            />
          </Form.Group>

          {/* fullServiceHeading & subheading */}
          <Form.Group className="mb-3">
            <h6 className="fw-bold text-secondary mb-2 fs-4">
              Full Service Heading
            </h6>
            <Form.Control
              type="text"
              placeholder="Full service heading"
              value={fullServiceHeading}
              onChange={(e) => setFullServiceHeading(e.target.value)}
              style={{ height: "45px", fontSize: "14px" }}
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <h6 className="fw-bold text-secondary mb-2 fs-4">
              Full Service Sub Heading
            </h6>
            <Form.Control
              type="text"
              placeholder="Full service sub heading"
              value={fullServiceSubHeading}
              onChange={(e) => setFullServiceSubHeading(e.target.value)}
              style={{ height: "45px", fontSize: "14px" }}
            />
          </Form.Group>

          {/* mainDescription (Quill) */}
          <Form.Group className="mb-4">
            <h6 className="fw-bold text-secondary mb-2 fs-4">
              Main Description
            </h6>
            <ReactQuill
              theme="snow"
              value={mainDescription}
              onChange={setMainDescription}
            />
          </Form.Group>

          {/* FAQs */}
          <div className="mb-3">
            <h6 className="fw-bold text-secondary mb-3 fs-4">FAQs</h6>
            {faqs.map((f, idx) => (
              <div
                key={idx}
                className="mb-3 p-3 border rounded bg-light-subtle"
              >
                <Form.Control
                  placeholder="Question"
                  className="mb-2 "
                  style={{ fontSize: "14px", height: "45px" }}
                  value={f.question}
                  onChange={(e) => {
                    const updated = [...faqs];
                    updated[idx].question = e.target.value;
                    setFaqs(updated);
                  }}
                />

                <Form.Control
                  placeholder="Answer"
                  as="textarea"
                  rows={2}
                  style={{ fontSize: "14px", height: "45px" }}
                  value={f.answer}
                  onChange={(e) => {
                    const updated = [...faqs];
                    updated[idx].answer = e.target.value;
                    setFaqs(updated);
                  }}
                />
                <Button
                  variant="danger"
                  className="mt-2 px-4 py-2 fw-semibold"
                  style={{ fontSize: "13px" }}
                  onClick={() => {
                    setFaqs((prev) => prev.filter((_, i) => i !== idx));
                  }}
                >
                  Remove
                </Button>
              </div>
            ))}

            <Button
              variant="dark"
              className="mt-2 px-4 py-2 fw-semibold"
              style={{ fontSize: "13px" }}
              onClick={() => setFaqs([...faqs, { question: "", answer: "" }])}
            >
              + Add FAQ
            </Button>
          </div>
        </div>
      </Modal.Body>

      {/* FOOTER (same clean layout) */}
      <Modal.Footer className="border-0 bg-white p-3 d-flex justify-content-end">
        <Button
          variant="outline-dark"
          size="lg"
          className="px-5 fw-semibold"
          onClick={onHide}
          disabled={loading}
        >
          Cancel
        </Button>

        <Button
          variant="dark"
          size="lg"
          className="px-5 fw-semibold"
          onClick={handleCreate}
          disabled={loading}
        >
          {loading ? "Creating..." : "Create"}
        </Button>
      </Modal.Footer>
    </Modal>
  );
}
