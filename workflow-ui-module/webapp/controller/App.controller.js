
  sap.ui.define(
    [
        "sap/ui/core/mvc/Controller",
        "sap/m/MessageBox"
    ],
    function(BaseController, MessageBox) {
      "use strict";

      return BaseController.extend("customer.workflowuimodule.controller.App", {
        onInit() {
        },

        onSubmitForm: function() {
          var oComponent = this.getOwnerComponent();

          // Get the current context data
          var oContextModel = oComponent.getModel("context");
          var contextData = oContextModel.getData();

          // Validate required fields before submission
          if (!contextData.businesspartner) {
            MessageBox.error("Please fill in the Business Partner field");
            return;
          }

          // You can complete the task directly from here
          // The inbox buttons (Approve/Reject) already handle completion via Component.js
          MessageBox.information("Form submitted successfully. Please use Approve or Reject buttons.");
        }
      });
    }
  );
  