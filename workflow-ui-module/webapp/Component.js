sap.ui.define(
  [
    "sap/ui/core/UIComponent",
    "sap/ui/Device",
    "customer/workflowuimodule/model/models",
    "sap/ui/model/json/JSONModel"
  ],
  function (UIComponent, Device, models, JSONModel) {
    "use strict";

    return UIComponent.extend(
      "customer.workflowuimodule.Component",
      {
        metadata: {
          manifest: "json",
        },

        init: function () {
          UIComponent.prototype.init.apply(this, arguments);

          this.setModel(models.createDeviceModel(), "device");

          var componentData = this.getComponentData();
          if (componentData && componentData.startupParameters) {
            this.setTaskModels();

            this.getInboxAPI().addAction(
              {
                action: "APPROVE",
                label: "Approve",
                type: "accept",
              },
              function () {
                this.completeTask(true);
              },
              this
            );

            this.getInboxAPI().addAction(
              {
                action: "REJECT",
                label: "Reject",
                type: "reject",
              },
              function () {
                this.completeTask(false);
              },
              this
            );
          } else {
            var mockContextModel = new JSONModel({
              businesspartner: "",
              businesspartnercategory: "",
              searchterm1: "",
              organizationbpname1: "",
              organizationbpname2: "",
              to_businesspartnerrole: "",
              country: "",
              cityname: "",
              postalcode: "",
              streetname: "",
              district: "",
              housenumber: "",
              language: "",
              region: "",
              emailaddress: "",
              phonenumber: "",
              bptaxtype: "",
              bptaxnumber: "",
              banknumber: "",
              bankaccount: "",
              bankcountrykey: "",
              customeraccountgroup: "",
              companycode: "",
              reconciliationaccount: "",
              paymentterms: "",
              salesorganization: "",
              distributionchannel: "",
              division: "",
              customerpricingprocedure: "",
              salesgroup: "",
              salesoffice: "",
              customerpricegroup: "",
              customergroup: "",
              itemorderprobabilityinpercent: "",
              customeraccountassignmentgroup: "",
              pricelisttype: "",
              shippingcondition: "",
              incotermsclassification: "",
              incotermstransferlocation: "",
              customerpaymentterms: "",
              salesdistrict: "",
              ordercombinationisallowed: false,
              currency: "",
              partnerfunction: "",
              bpcustomernumber: "",
              departurecountry: "",
              customertaxcategory: "",
              customertaxclassification: "",
              createdBy: "",
              rejectReason: "",
              approved: false
            });
            this.setModel(mockContextModel, "context");
          }
        },

        setTaskModels: function () {
          var startupParameters = this.getComponentData().startupParameters;
          this.setModel(startupParameters.taskModel, "task");

          var taskContextModel = new JSONModel(
            this._getTaskInstancesBaseURL() + "/context"
          );
          
          var that = this;
          taskContextModel.attachRequestCompleted(function() {
            var data = taskContextModel.getData();
            var transformedData = that._transformToLowercase(data);
            taskContextModel.setData(transformedData);
          });
          
          this.setModel(taskContextModel, "context");
        },

        _transformToLowercase: function(data) {
          if (!data) return {};
          
          var transformed = {};
          for (var key in data) {
            if (data.hasOwnProperty(key)) {
              var lowercaseKey = key.charAt(0).toLowerCase() + key.slice(1);
              transformed[lowercaseKey] = data[key];
            }
          }
          return transformed;
        },

        _transformToCapitalized: function(data) {
          if (!data) return {};
          
          var transformed = {};
          for (var key in data) {
            if (data.hasOwnProperty(key)) {
              var capitalizedKey = key.charAt(0).toUpperCase() + key.slice(1);
              transformed[capitalizedKey] = data[key];
            }
          }
          return transformed;
        },

        _getTaskInstancesBaseURL: function () {
          return (
            this._getWorkflowRuntimeBaseURL() +
            "/task-instances/" +
            this.getTaskInstanceID()
          );
        },

        _getWorkflowRuntimeBaseURL: function () {
          return "/api/public/workflow/rest/v1";
        },

        getTaskInstanceID: function () {
          return this.getModel("task").getData().InstanceID;
        },

        getInboxAPI: function () {
          var startupParameters = this.getComponentData().startupParameters;
          return startupParameters.inboxAPI;
        },

        completeTask: function (approvalStatus) {
          var sOutcomeId = approvalStatus ? "approve" : "reject";

          var contextData = this.getModel("context").getData();

          contextData.approved = approvalStatus;
          contextData.decision = sOutcomeId;

          this.getModel("context").setData(contextData);

          this._patchTaskInstance(sOutcomeId);
          this._refreshTaskList();
        },

        _patchTaskInstance: function (sOutcomeId) {
          var contextData = this.getModel("context").getData();

          if (!contextData.decision) {
            contextData.decision = sOutcomeId;
          }

          var data = {
            status: "COMPLETED",           
            decision: sOutcomeId,         
            context: {
              form_submit_1: contextData   
            }
          };

          // DEBUG: Log the data being sent to workflow
          // console.log("=== SENDING TO WORKFLOW ===");
          // console.log("Decision (outcome):", sOutcomeId);
          // console.log("Approved field value:", contextData.approved);
          // console.log("Businesspartner:", contextData.businesspartner);
          // console.log("Nested under form_submit_1:", data.context.form_submit_1);
          // console.log("Full payload:", JSON.stringify(data, null, 2));
          // console.log("==========================");

          jQuery.ajax({
            url: this._getTaskInstancesBaseURL(),
            method: "PATCH",
            contentType: "application/json",
            async: false,
            data: JSON.stringify(data),
            headers: {
              "X-CSRF-Token": this._fetchToken(),
            },
            success: function(result) {
              console.log("Task completed successfully");
              console.log("Response:", result);
            },
            error: function(xhr, status, error) {
              console.error("Failed to complete task:", error);
              console.error("Response:", xhr.responseText);
              sap.m.MessageBox.error("Failed to complete task: " + error);
            }
          });
        },

        _fetchToken: function () {
          var fetchedToken;

          jQuery.ajax({
            url: this._getWorkflowRuntimeBaseURL() + "/xsrf-token",
            method: "GET",
            async: false,
            headers: {
              "X-CSRF-Token": "Fetch",
            },
            success(result, xhr, data) {
              fetchedToken = data.getResponseHeader("X-CSRF-Token");
            },
          });
          return fetchedToken;
        },

        _refreshTaskList: function () {
          this.getInboxAPI().updateTask("NA", this.getTaskInstanceID());
        },
      }
    );
  }
);
