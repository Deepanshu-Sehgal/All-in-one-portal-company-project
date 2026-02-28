// src/pages/DeleteCategory.jsx
import React, { useState } from "react";
import { Modal, Button } from "react-bootstrap";
import axios from "axios";
import { toast } from "react-toastify";
import { BASE_URL_USER } from "../API";

export default function DeleteCategory({ show, onHide, category, onDeleted }) {
  const token = localStorage.getItem("token");
  const [loading, setLoading] = useState(false);

  const handleDelete = async () => {
    if (!category) return;
    if (!window.confirm("Are you sure you want to delete this category?")) {
      return;
    }
    setLoading(true);
    try {
      await axios.delete(`${BASE_URL_USER}/category/${category._id}`, {
        headers: { Token: token },
      });
      toast.success("Category deleted");
      onDeleted?.();
    } catch (err) {
      console.error("Delete category error:", err);
      toast.error("Failed to delete category");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal show={show} onHide={onHide} centered>
      <Modal.Header closeButton>
        <Modal.Title>Delete Category</Modal.Title>
      </Modal.Header>

      <Modal.Body>
        <p>
          Are you sure you want to delete the category{" "}
          <strong>{category?.title}</strong>?
        </p>
      </Modal.Body>

      <Modal.Footer>
        <Button variant="secondary" onClick={onHide} disabled={loading}>
          Cancel
        </Button>
        <Button variant="danger" onClick={handleDelete} disabled={loading}>
          {loading ? "Deleting..." : "Yes, Delete"}
        </Button>
      </Modal.Footer>
    </Modal>
  );
}
