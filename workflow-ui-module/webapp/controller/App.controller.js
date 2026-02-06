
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

          var oContextModel = oComponent.getModel("context");
          var contextData = oContextModel.getData();

          if (!contextData.businesspartner) {
            MessageBox.error("Please fill in the Business Partner field");
            return;
          }
          MessageBox.information("Form submitted successfully. Please use Approve or Reject buttons.");
        }
      });
    }
  );
  