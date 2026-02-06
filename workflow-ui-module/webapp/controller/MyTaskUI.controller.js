
    sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageBox"
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     * @param {typeof sap.ui.model.json.JSONModel} JSONModel
     * @param {typeof sap.m.MessageBox} MessageBox
     */
    function (Controller, JSONModel, MessageBox) {
        "use strict";

        return Controller.extend("customer.workflowuimodule.controller.MyTaskUI", {
            onInit: function () {
                var oModel = new JSONModel();
                this.getView().setModel(oModel, "view");
                this._loadTaskContext();
            },

            _loadTaskContext: function () {
                var that = this;
                var sContextPath = this._getContextPath();
                
                if (sContextPath) {
                    // Load the task context from the workflow
                    fetch(sContextPath)
                        .then(function (response) {
                            if (response.ok) {
                                return response.json();
                            }
                            throw new Error("Failed to load context");
                        })
                        .then(function (data) {
                            that.getView().getModel("view").setData({
                                context: data,
                                decision: null
                            });
                        })
                        .catch(function (error) {
                            console.error("Error loading context:", error);
                            MessageBox.error("Failed to load task details");
                        });
                }
            },

            _getContextPath: function () {
                // Extract context path from URL parameters or use default
                var urlParams = new URLSearchParams(window.location.search);
                return urlParams.get("contextPath") || "/api/context";
            },

            onApprove: function () {
                this._submitDecision("Approve");
            },

            onReject: function () {
                this._submitDecision("Reject");
            },

            _submitDecision: function (decision) {
                var that = this;
                var oModel = this.getView().getModel("view");
                var contextData = oModel.getData().context || {};

                var payload = {
                    decision: decision,
                    context: contextData,
                    timestamp: new Date().toISOString()
                };

                fetch("/api/tasks/complete", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "X-CSRF-Token": this._getCSRFToken()
                    },
                    body: JSON.stringify(payload)
                })
                    .then(function (response) {
                        if (response.ok) {
                            MessageBox.success("Task completed successfully");
                            // Navigate back or refresh
                            window.location.reload();
                        } else {
                            return response.json().then(function (error) {
                                throw new Error(error.message || "Failed to submit decision");
                            });
                        }
                    })
                    .catch(function (error) {
                        console.error("Error submitting decision:", error);
                        MessageBox.error("Error: " + error.message);
                    });
            },

            _getCSRFToken: function () {
                var cookies = document.cookie.split(';');
                for (var i = 0; i < cookies.length; i++) {
                    var cookie = cookies[i].trim();
                    if (cookie.startsWith('XSRF-TOKEN=')) {
                        return cookie.substring(11);
                    }
                }
                return "";
            }
        });
    });

