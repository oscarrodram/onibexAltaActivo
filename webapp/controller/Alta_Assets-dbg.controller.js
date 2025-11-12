sap.ui.define([
	"sap/ui/core/mvc/Controller",
	"crown/altactivofijo/view/fragments/Addings/Alta_Addings_Asset_Table",
	"crown/altactivofijo/view/fragments/Complements/Alta_Complements_Asset_Table",
	"crown/altactivofijo/view/fragments/Depuration/Alta_Depuration_Asset_Table",
	"sap/ui/model/json/JSONModel",
	"sap/ui/core/Fragment",
	"sap/m/MessageBox",
	"sap/ui/model/Filter",
	"sap/ui/core/ListItem",
	"sap/ui/core/Item",
	"sap/ui/core/format/NumberFormat",
	"sap/ui/core/message/Message",
	"sap/m/Token",
	"sap/m/SearchField",
	"sap/m/Label",
	"sap/m/ColumnListItem"
], function (Controller, AddAssTabJS, CompAssTabJS, DepAssTabJS, JSONModel, Fragment, MessageBox, Filter, ListItem, Item, NumberFormat, Message, Token, SearchField, Label, ColumnListItem) {
	"use strict";
	
	const oFileReader = new FileReader(),
		  sAltaModelPath = jQuery.sap.getModulePath("crown.altactivofijo","/model/altactfijo.json");
	
	let oFragmentPaths = { AP: {items: "crown.altactivofijo.view.fragments.Principal.Alta_Principal_Asset_Table_items",
										 columns: "crown.altactivofijo.view.fragments.Principal.Alta_Principal_Asset_Table_columns",
										 title: "altaTablePrincipalAssetsHeaderTitle"
										},
							 CP: {items: "crown.altactivofijo.view.fragments.Complements.Alta_Complements_Asset_Table_items",
										   columns: "crown.altactivofijo.view.fragments.Complements.Alta_Complements_Asset_Table_columns",
										   title: "altaTableComplementsAssetsHeaderTitle"
										},
							 DP: {items: "crown.altactivofijo.view.fragments.Depuration.Alta_Depuration_Asset_Table_items",
										  columns: "crown.altactivofijo.view.fragments.Depuration.Alta_Depuration_Asset_Table_columns",
										  title: "altaTableDepurationAssetsHeaderTitle"
										},
							 AD: {items: "crown.altactivofijo.view.fragments.Addings.Alta_Addings_Asset_Table_items",
									   columns: "crown.altactivofijo.view.fragments.Addings.Alta_Addings_Asset_Table_columns",
									   title: "altaTableAddingsAssetsHeaderTitle"
										}
							},
		oFragmentPathsText = {
								"Activo Principal": "AP",
								"Subnúmero": "CP",
								"Depuración": "DP",
								"Adiciones": "AD"
							},
							
		aPlantsFilters = [];


	return Controller.extend("crown.altactivofijo.controller.Alta_Asset", {
		
		AddAssTabJS: AddAssTabJS,
		CompAssTabJS: CompAssTabJS,
		DepAssTabJS: DepAssTabJS,

	//####################### APP Life methods ##################
		numberFormatDisplay:function(value){
			if(value){
				var x = value;
				return x.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
			}
			return "";
		},
		onInit: function () {
			
			//Init Views
			//Removing Uploader control from the screen
					if(this.getView().byId("altaTableFileUploader") && this.getView().byId("altaTableFileUploader").oBrowse) {
						
	
						let oUploader = this.getView().byId("altaTableFileUploader").oBrowse;
						
							oUploader.onAfterRendering = oEvent => {
								
								let that = oEvent.srcControl;
								if (that._bRenderActive) {
									that._activeButton();
									// now, this._bActive may be false if the button was disabled
									that._bRenderActive = that._bActive;
								}
						
								if (that._bFocused) {
									that._toggleLiveChangeAnnouncement("polite");
								}
						
								that.$().off("mouseenter", that._onmouseenter);
								
								 let oUploader = document.getElementById(that.getId()),
								 child = oUploader.lastElementChild; 
								
						         while (child) {
						             oUploader.removeChild(child);
						             child = oUploader.lastElementChild;
						         }
							};
						
						
						
					}
			 	 
			
			//Global variables (this)
			this.oAltaTable = this.getView().byId("altaTable") ? this.getView().byId("altaTable") : undefined;
			this.oI18nTexts = this.getOwnerComponent().getModel("i18n").getResourceBundle();
			
			//Models
			//this.getOwnerComponent().getModel("Alta").setDefaultBindingMode("OneWay");
			//Set Deivisions depending on the Plant Nand SOciety Selected
			
			// Register the view with the message manager
			this._oMessageManager = sap.ui.getCore().getMessageManager();
			this._oMessageManager.registerObject(this.getView(), true);
			var oMessagesModel = this._oMessageManager.getMessageModel();
			this._oBinding = new sap.ui.model.Binding(oMessagesModel, "/", oMessagesModel.getContext("/"));
			this._oBinding.attachChange(function (oEvent) {
				
				var aMessages = oEvent.getSource().getModel().getData();
				
				if(aMessages.filter(oMessage => oMessage.type === "Error" && !oMessage.technical).length > 0) { 
					this.getView().getModel("View").setProperty("/enableCreate", false);
					this.getView().getModel("View").setProperty("/enableValidate", false); 
				}
				
			},this);
			
			//Init Functions
			oFileReader.onload = this._onReadExcel.bind(this);
			
			//Initial logic
			//Set User ID && Society Catalog
			this.getOwnerComponent()._setUserInfo();
			this._getSocietyCatalog(this.getOwnerComponent().getModel("User").getProperty("/name"));
			//Set Correct Table when navigate
			//this.getOwnerComponent().getComponentData().startupParameters.Tipo_Solicitud = ["Activo Principal"];
			//this.getOwnerComponent().getComponentData().startupParameters.Wf_Instance_ID = ["38f19160-0abf-11ed-b2d2-00163ee57465"];
			 if(this.getOwnerComponent().getComponentData().startupParameters && this.getOwnerComponent().getComponentData().startupParameters.Tipo_Solicitud && this.oAltaTable) {
			 
			 	//Init Data for a Create a Request
			 	let sSolNum = this.getOwnerComponent().getComponentData().startupParameters.Wf_Instance_ID[0] ? this.getOwnerComponent().getComponentData().startupParameters.Wf_Instance_ID[0] : "";
			 	
			 	if(!sSolNum) {
			 		let oNewAltaData = Object.assign(this.getOwnerComponent().getModel("Alta").getData(),this.getOwnerComponent().getComponentData().startupParameters);
			 	
			 		this.getOwnerComponent().getModel("Alta").setData(oNewAltaData);
			 			let sAltaType = this.getOwnerComponent().getComponentData().startupParameters.Tipo_Solicitud[0].replace("%20"," ");
						this.getOwnerComponent().getModel("Alta").setProperty("/TypeRequest", sAltaType);
				 	this._setAltaTable(oFragmentPathsText[sAltaType]);
			 	} else {
			 		this._getWFData(sSolNum);
			 		
			 	}
			 	
			} 
		
		},
		
		// onAfterRendering: function() {
		// 	debugger
		// },
	
		//######################## Table Methods #################################
		
		_AddRow: function (iRows) {
			
			if(iRows > 0 && this.oAltaTable && this.oAltaTable instanceof sap.m.Table) {//oEvent && oEvent.getSource() && oEvent.getSource().getParent() && oEvent.getSource().getParent().getParent() instanceof sap.m.Table) {
				
				 const oTable = this.oAltaTable;
				 
				 for(let i=0; i < iRows; i++) {
				 
				 let iNewRow = oTable.getBinding("items") ? oTable.getBinding("items").getModel().getProperty("/data").length : 0;
					 
					 oTable.getBinding("items").getModel().setProperty("/data/" + iNewRow, {
																								"Orden": "",
																								"AFEC": "",
																								"AFCuenta": " ",
																								"Subnumero": " ",
																								"Division": "",
																								"CeCo": "",
																								"Cantidad": 0,
																								"ClasAF": "",
																								"NomAF": "",
																								"Imp": 0,
																								"NumSer": " ",
																								"Modelo": " ",
																								"Unidades": "PZA",
																								"Proveedor": "",
																								"Pais": ""
																									}	);
				 
				this._setTableCount(iNewRow + 1);	//Coloca la cantidad de Rows como texto
				
				//Validate if all the data is full.
			let bVisible = this._validateFields() ? true : false;
			this.getView().getModel("View").setProperty("/enableValidate", bVisible);
			this.getView().getModel("View").setProperty("/enableCreate", bVisible);
				
				 }
			}
			
		},
		
		onRemoveRow: function (oEvent) {
			
			if(oEvent && oEvent.getSource() && oEvent.getSource() instanceof sap.m.Table) {
				
				const oTable = oEvent.getSource();
				let oItem = oEvent.getParameter("listItem"),
					i = oItem.getBindingContext("Alta").getPath().substr(-1),
					oData = oItem.getBindingContext("Alta").getModel().getProperty("/data"),
					oModelData = oItem.getBindingContext("Alta").getModel().getData();
				
					oData.splice(i,1);
					
					oModelData.data = oData;
				
					this.getOwnerComponent().setModel(new JSONModel(oModelData), "Alta"); //Recreate the Model
					
					this._calculateSum("Both"); //Calcula las sumas en los footers
					oData.length > 0 ? this._setTableCount(oData.length) : null; //Coloca la cantidad de Rows como texto
			
						//Validate if all the data is full.
					let bVisible = this._validateFields() ? true : false;
					this.getView().getModel("View").setProperty("/enableValidate", bVisible);
					this.getView().getModel("View").setProperty("/enableCreate", bVisible);
			}
			
		},
		
		onRemoveAllRows: function (oEvent) {
			this.getOwnerComponent().getModel("Alta").setProperty("/data/",[{
																				"Orden": "",
																				"AFEC": "",
																				"AFCuenta": " ",
																				"Division": "",
																				"CeCo": "",
																				"Cantidad": 0,
																				"ClasAF": "",
																				"NomAF": "",
																				"Imp": 0,
																				"NumSer": " ",
																				"Modelo": " ",
																				"Unidades": "PZA",
																				"Proveedor": "",
																				"Pais": ""
																					}]
																	);	
			this._calculateSum("Both");
			 this._setTableCount(1);
			 
			 //Validate if all the data is full.
			let bVisible = this._validateFields() ? true : false;
			this.getView().getModel("View").setProperty("/enableValidate", bVisible);
			this.getView().getModel("View").setProperty("/enableCreate", bVisible);
		}, 
		
		onExportAltaTable: function (sType) {
			
			if(sType === "Data") {
			
			  const rows = this.getOwnerComponent().getModel("Alta").getProperty("/data"),
			 /* generate worksheet and workbook */
					worksheet = XLSX.utils.json_to_sheet(rows),
					workbook = XLSX.utils.book_new();
			  
			  XLSX.utils.book_append_sheet(workbook, worksheet, this.getOwnerComponent().getModel("Alta").getProperty("/TypeRequest"));
			
			  /* fix headers */
			  //XLSX.utils.sheet_add_aoa(worksheet, [["Name", "Birthday"]], { origin: "A1" });
			
			  /* calculate column width */
			  //const max_width = rows.reduce((w, r) => Math.max(w, r.name.length), 10);
			  //worksheet["!cols"] = [ { wch: max_width } ];
			
			  /* create an XLSX file and try to save to Presidents.xlsx */
			  XLSX.writeFile(workbook, "Alta_" + this.getOwnerComponent().getModel("Alta").getProperty("/TypeRequest") + ".xlsx");
			  
			} else if (sType === "Template") {
				let oHeader, oWorkbook, oWorkSheet;
				if (this.getOwnerComponent().getModel("Alta").getProperty("/TypeRequest")==='AD'){
					oHeader = [{'Orden Interna/PEP' : '', 
									'Activo Fijo en Curso' : '', 
									'Nuevo Activo No.' : '',
									'Subnumero' : '',
									'División' : '',
									'CeCo' : '',
									'Cantidad' : '',
									'No. Clase de Activo' : '',
									'Nombre Clase de Activo' : '',
									'Descripción Detallada' : '',
									'Importe' : '',
									'Número de Serie' : '',
									'Modelo' : '',
									'Proveedor' : '',
									'País de Origen' : ''
								}],
					  oWorkbook = XLSX.utils.book_new(),
					  oWorkSheet = XLSX.utils.json_to_sheet(oHeader);
				} else {
					oHeader = [{'Orden Interna/PEP' : '', 
									'Activo Fijo en Curso' : '', 
									'Nuevo Activo No.' : '',
									'División' : '',
									'CeCo' : '',
									'Cantidad' : '',
									'No. Clase de Activo' : '',
									'Nombre Clase de Activo' : '',
									'Descripción Detallada' : '',
									'Importe' : '',
									'Número de Serie' : '',
									'Modelo' : '',
									'Proveedor' : '',
									'País de Origen' : ''
								}],
					  oWorkbook = XLSX.utils.book_new(),
					  oWorkSheet = XLSX.utils.json_to_sheet(oHeader);
				}
				
				XLSX.utils.book_append_sheet(oWorkbook, oWorkSheet, this.getOwnerComponent().getModel("Alta").getProperty("/TypeRequest"));
				
				XLSX.writeFile(oWorkbook, "Template Alta" + this.getOwnerComponent().getModel("Alta").getProperty("/TypeRequest") + ".xlsx");
			}
			
		},
		
		onImportAltaTable: function () {
			this.getView().byId("altaTableFileUploader").FUEl.click();
		},
		
		onFileUpload: function (oEvent) {
			
			const oFile = oEvent.getParameter("files")[0];
			
			oFileReader.readAsArrayBuffer(oFile);
			
		},
		
		//##################### Cells Methods ###############################
		
		onUpdateField: function (oEvent) {
			
			if(oEvent && oEvent.getSource() && ( oEvent.getSource() instanceof sap.m.Input || oEvent.getSource() instanceof sap.m.StepInput) ) {
				let oControl = oEvent.getSource(), 
					sPath = oControl.getBindingContext("Alta") ? oControl.getBindingContext("Alta").getPath() + "/" + oControl.getName() : "/" + oControl.getName();				
				
						 if(oControl.getName() === "Proveedor") {
							sPath = oControl.getBindingContext("Alta") ? oControl.getBindingContext("Alta").getPath() + "/Pais" : "";
							
							oEvent.getParameter("selectedRow") ? 
							oControl.getBindingContext("Alta").getModel().setProperty(sPath, oEvent.getParameter("selectedRow").getBindingContext("VendorsFilteredCatalog").getProperty("Land1"), true) : 
							oEvent.getParameter("selectedItem") ? 
							oControl.getBindingContext("Alta").getModel().setProperty(sPath, oEvent.getParameter("selectedItem").getBindingContext("VendorsFilteredCatalog").getProperty("Land1"), true) : 
							oControl.getSelectedItem() ? oControl.getBindingContext("Alta").getModel().setProperty(sPath, sap.ui.getCore().byId(oControl.getSelectedItem()).getBindingContext("VendorsFilteredCatalog").getProperty("Land1"), true) : 
							null;
						}
					
					this._calculateSum(oControl.getName());
					
			} else if(oEvent && oEvent.getSource() && oEvent.getSource() instanceof sap.m.ComboBox) {
				let	oControl = oEvent.getSource(), 
					sPath = oControl.getBindingContext("Alta") ? oControl.getBindingContext("Alta").getPath() + "/" + oControl.getName() : "/" + oControl.getName();
					
					
					 if(oControl.getSelectedKey()) {
						
					 	oControl.getValueState() === "Error" ? oControl.setValueState("None") : null;
					 	
					 	var aMessage = this._oMessageManager.getMessageModel().getData().filter(oMessage => oMessage.id === oControl.getId().split("--").pop());
						aMessage.length > 0 ? this._oMessageManager.removeMessages(aMessage) : null;
					
						if(oControl.getName() === "TypeRequest") {
							
							if(!this.getOwnerComponent().getModel("Alta").getProperty("/societyCode") || 
								!this.getOwnerComponent().getModel("Alta").getProperty("/plantCode") ) {
								MessageBox.warning(this.oI18nTexts.getText("noHeaderDataSelected"));
							}
							
							this._setAltaTable(oControl.getSelectedKey());
							
						} else if(oControl.getName() === "Sociedad") { //Colocar que plantas puede seleccionar el usuario.
							
							aPlantsFilters.push(new Filter("SocietyCode", "EQ", oControl.getSelectedKey()));
							this.getView().byId("altaPlanta").bindItems({path: '/PlantSet', model: 'AssetsCatalogs', templateShareable: false, 
																		filters: aPlantsFilters,
																		template: new ListItem({key: "{AssetsCatalogs>PlantCode}", 
																							text: "{AssetsCatalogs>Description} ({AssetsCatalogs>PlantCode})", 
																							additionalText: "{AssetsCatalogs>PlantCode}"
																							})
																		});
							aPlantsFilters.pop();
							//Set Verdors Depending on the Society Selected
							this.loadEntity("SAPAFCatalogs", "VendorsFilteredCatalog", "/Vendor", [new Filter("CompCode", "EQ", oControl.getSelectedKey())]);
							//Set AFEC Depending on the Society Selected - 
							this.loadEntity("SAPAFCatalogs", "AFECFilteredCatalog", "/AfecSet", [new Filter("Bukrs", "EQ", oControl.getSelectedKey())]);
							//Set ClasAF Depending on selected Society
							this.loadEntity("SAPAFCatalogs", "ClasAFFilteredCatalog", "/ClassAFSet", [new Filter("IBukrs", "EQ", oControl.getSelectedKey())]);
							
						} else if(oControl.getName() === "Planta") {
							
							const aFilters = [new Filter("PlantCode", "EQ", oControl.getSelectedKey()),
														new Filter("SocietyCode", "EQ", this.getView().getModel("Alta").getProperty("/societyCode"))];
							
							//Set Deivisions depending on the Plant Nand SOciety Selected
							this.loadEntity("AssetsCatalogs", "DivisionFilteredCatalog", "/DivisionSet", aFilters);
							//Request all catalogs for Approvers
							this._getWFApprovers(aFilters);
	
						} else if (oControl.getName() === "Division") {
							
							const aCostCenterFilters = [new Filter("Bukrs", "EQ", this.getView().getModel("Alta").getProperty("/societyCode")),
														new Filter("Gsber", "EQ", oControl.getSelectedKey())],
									oCeCoControl = sap.ui.getCore().byId(oControl.getId().replace("Division","CeCo"));					
														
							
						//Creates a new Model CeCo into the specific oCeCoControl
							
							this.loadEntity('SAPAFCatalogs', "CeCoFilteredCatalog", '/CostCenter', aCostCenterFilters , oCeCoControl ); 
						}
					
					 } else {
					 	
					 	oControl.setValueState("Error");
					 	this._oMessageManager.addMessages(new Message({id: oControl.getId().split("--").pop(), type: "Error", target: oControl.getId() + "/selectedKey"}));
					 	
						oControl.setSelectedKey();
					 }
			} 
			
			//Validate if all the data is full.
			this.getView().getModel("View").setProperty("/enableValidate", this._validateFields());
	
		},
		
		returnSuggestionRowValidator: function (sName) {
			
			return this.suggestionRowValidator;	
		},
		
		suggestionRowValidator: function (oColumnListItem) {
			let oItem;
		
			oItem = new Item({
				key: oColumnListItem.getBindingContext("VendorsFilteredCatalog").getProperty("Lifnr"),
				text: oColumnListItem.getBindingContext("VendorsFilteredCatalog").getProperty("Name1")
			});
			
			return oItem
		},
		
		onValueHelpRequested: function(oEvent) {
		
		let oVHDialog = this.getView().byId("ValueHelp"), //this.getView().byId("VH" + oEvent.getSource().getName()),
			oInput = oEvent.getSource(),
			oVHConfig = this.getOwnerComponent().getModel("VHColumns").getProperty("/" + oInput.getName()),
			aCols = oVHConfig.cols,
			oColsModel = new JSONModel(oVHConfig);
			
			//Set Table Config
			oVHDialog.getTableAsync().then(function (oTable) {
				
				oTable.setModel(oColsModel, "columns");

				if (oTable.bindRows && oInput.getBindingInfo("suggestionItems")) {
					oTable.setModel(oInput.getBindingInfo("suggestionItems").binding.getModel());
					oTable.bindAggregation("rows", oInput.getBindingInfo("suggestionItems").binding.getPath());
				}

				if (oTable.bindItems) {
					oTable.bindAggregation("items", oInput.getBindingInfo("items").getPath(), function () {
						return new ColumnListItem({
							cells: aCols.map(function (column) {
								return new Label({ text: "{" + column.template + "}" });
							})
						});
					});
				}

				oVHDialog.update();
				
			}.bind(this));
			
			//addTokens to the Value Help
			oVHDialog.setTokens([new Token({ key: oInput.getSelectedKey(),  text: oInput.getValue() })]);
			
			//Set VH Config (Title, Key, descriptionKey)
			oVHDialog.setTitle(this.oI18nTexts.getText(oVHConfig.title));
			oVHDialog.setKey(oVHConfig.key);
			oVHDialog.setDescriptionKey(oVHConfig.descriptionKey);
			oVHDialog.getCustomData()[0].setValue(oInput.getId());
			//Add new SearchField
			oVHDialog.getFilterBar().setBasicSearch(new SearchField({ id: this.getView().createId(oVHDialog.getId() + "--SearchField") , showSearchButton: false, 
																		search: oEvent => oVHDialog.getFilterBar().search() }));
			//******
			
		oVHDialog.open();

		},

		onValueHelpOkPress: function (oEvent) {

			var aTokens = oEvent.getParameter("tokens");

			if (aTokens.length > 0) {
				
				const oInput = sap.ui.getCore().byId(oEvent.getSource().getCustomData()[0].getValue()),
					  sBindingPath = oInput.getBindingInfo("selectedKey") && oInput.getBindingInfo("selectedKey").binding ? oInput.getBindingInfo("selectedKey").binding.getPath() : 
									oInput.getBindingInfo("value") && oInput.getBindingInfo("value").binding ? oInput.getBindingInfo("value").binding.getPath() : oInput.getName(),
						sPropertyFullPath = oInput.getBindingContext("Alta").getPath() + "/" + sBindingPath;
				
				this.getOwnerComponent().getModel("Alta").setProperty(sPropertyFullPath, aTokens[0].getKey());
				oInput.setSelectedKey(aTokens[0].getKey());
				oInput.fireChange();
			}
			oEvent.getSource().close();
		},

		onValueHelpCancelPress: function (oEvent) {
			oEvent.getSource().close();
		},

		onValueHelpAfterClose: function (oEvent) {
			this.getView().byId(oEvent.getSource().getFilterBar().getBasicSearch()).destroy();
			
		},
		
		onValueHelpSearch: function (oEvent) {
			
			let oVHD = this.getView().byId("ValueHelp") ? this.getView().byId("ValueHelp") :
						oEvent.getSource().getParent().getParent().getParent().getParent() ,
				sSearchQuery = this.getView().byId(oEvent.getSource().getBasicSearch()).getValue(),
				aSelectionSet = oEvent.getParameter("selectionSet");

			var aFilters = aSelectionSet.reduce(function (aResult, oControl) {
				if (oControl.getValue()) {
					aResult.push(new Filter({
											path: oControl.getName(),
											operator: "Contains",
											value1: oControl.getValue()
										}));
				}

				return aResult;
			}, []);
			
			//Setting the filter on all the columns **Contains**
			
			
				let aSearchFieldFilters =
												
				oVHD.getTable().getBinding("columns").getModel().getProperty("/cols").reduce((aResult, oBindCol) => {
					
					if(sSearchQuery) {
						aResult.push(new Filter({
												path: oBindCol.template,
												operator: "Contains",
												value1: sSearchQuery
											}));
					}
					
					return aResult;
					
				},[]);
				
				aSearchFieldFilters.length > 0 ? 
				
												aFilters.push(new Filter({
																		filters: aSearchFieldFilters,
																		and: false
																				})) : null;
			

			//Filter data on ValueHelp
			oVHD.getTableAsync().then(function (oTable) {
				
				if (oTable.bindRows) {
					oTable.getBinding("rows").filter(new Filter({
																filters: aFilters,
																and: true
															}));
				}
				
				if (oTable.bindItems) {
					oTable.getBinding("items").filter(new Filter({
																filters: aFilters,
																and: true
															}));
				}

				// This method must be called after binding update of the table.
				oVHD.update();
			});
			
		},
		
		//##################### Drag & Drop Methods ###########################
		
		onDropRow: function (oEvent) {
			let iDraggedControlOriginalPosition = oEvent.getSource().getParent().indexOfItem(oEvent.getParameter("draggedControl")),
			    iDraggedControlNewPosition = oEvent.getSource().getParent().indexOfItem(oEvent.getParameter("droppedControl")),
			    oData = this.getOwnerComponent().getModel("Alta").getProperty("/data"),
			    oModelData = this.getOwnerComponent().getModel("Alta").getData(),
				oDraggedData = oData.splice(iDraggedControlOriginalPosition,1)[0]; //Remove dragged COntrol
				
				oData.splice(iDraggedControlNewPosition,0,oDraggedData); //Insert Dragged Control in the new position
				oModelData.data = oData;
				
				this.getOwnerComponent().setModel(new JSONModel(oModelData),"Alta"); //Recreate the Model
		},
		
		//#######################################################################
		
		//######################## Extra Methdos Table ######################
		
		_onReadExcel: function (oEvent) {
			
			//Set View busy
			this.getView().getModel("View").setProperty("/busy", true);
			
			const aRrayBuffer = oEvent.target.result;
			
			let oWorkBook = XLSX.read(aRrayBuffer),
				aRowsData = XLSX.utils.sheet_to_row_object_array(oWorkBook.Sheets[oWorkBook.SheetNames[0]]),
				aAltaData = [],
				i = 0,
				iCantTotal = 0,
				aDivisions = this.getOwnerComponent().getModel("DivisionFilteredCatalog").getData(),
				oRowData;

				
				if(aRowsData[i]["Orden Interna/PEP"] && aDivisions instanceof Array) {
			
					do{
						
						oRowData = aRowsData[i];
						let bCorrectDivision = oRowData && oRowData["División"] && aDivisions.filter(oDivision => oDivision.DivisionCode === oRowData["División"].replace("\n","")).length > 0 ? true : false;
						
						if(oRowData && oRowData["Orden Interna/PEP"] ){
						
						if (this.getOwnerComponent().getModel("Alta").getProperty("/TypeRequest") === 'AD') {
							
							this.getOwnerComponent().getModel("Alta").oData.data.push({//aAltaData.push({
											"Orden": oRowData["Orden Interna/PEP"].replace("\n",""),
											"AFEC": oRowData["Activo Fijo en Curso"] ? String(oRowData["Activo Fijo en Curso"]) : "",
											"AFCuenta": this.getOwnerComponent().getModel("Alta").getProperty("/TypeRequest") === "AP" || 
														this.getOwnerComponent().getModel("Alta").getProperty("/TypeRequest") === "DP" ? " " : String(oRowData["Nuevo Activo No."]).replace("\n",""),
											"Subnumero": String(oRowData["Subnumero"]).replace("\n","") ? String(oRowData["Subnumero"]).replace("\n","") : "",
											"Division": bCorrectDivision ? oRowData["División"].replace("\n","") : "",
											"CeCo": oRowData["CeCo"] ? String(oRowData["CeCo"]) : "",
											"Cantidad": oRowData["Cantidad"] ? oRowData["Cantidad"] : 0,
											"ClasAF": oRowData["No. Clase de Activo"] ? oRowData["No. Clase de Activo"].replace("\n","") : String(oRowData["No. Clase de Activo"]),
											"NomAF": oRowData["Descripción Detallada"] ? (oRowData["Descripción Detallada"].replace("\n","")).substring(0, 50) : (String(oRowData["Descripción Detallada"])).substring(0, 50),
											"Imp": oRowData["Importe"],
											"NumSer": oRowData["Número de Serie"] ? oRowData["Número de Serie"].replace("\n","") : "S/N",
											"Modelo": oRowData["Modelo"] ? oRowData["Modelo"].replace("\n","") : oRowData["Modelo"],
											"Proveedor": oRowData["Proveedor"] ? String(oRowData["Proveedor"]).replace("\n","") : "",
											"Unidades" : "PZA",
											"Pais": oRowData["País de Origen"] ? oRowData["País de Origen"].replace("\n","") : oRowData["País de Origen"]
												});
												
						} else {
							this.getOwnerComponent().getModel("Alta").oData.data.push({//aAltaData.push({
											"Orden": oRowData["Orden Interna/PEP"].replace("\n",""),
											"AFEC": oRowData["Activo Fijo en Curso"] ? String(oRowData["Activo Fijo en Curso"]) : "",
											"AFCuenta": this.getOwnerComponent().getModel("Alta").getProperty("/TypeRequest") === "AP" || 
														this.getOwnerComponent().getModel("Alta").getProperty("/TypeRequest") === "DP" ? " " : String(oRowData["Nuevo Activo No."]).replace("\n",""),
											"Division": bCorrectDivision ? oRowData["División"].replace("\n","") : "",
											"CeCo": oRowData["CeCo"] ? String(oRowData["CeCo"]) : "",
											"Cantidad": oRowData["Cantidad"] ? oRowData["Cantidad"] : 0,
											"ClasAF": oRowData["No. Clase de Activo"] ? oRowData["No. Clase de Activo"].replace("\n","") : String(oRowData["No. Clase de Activo"]),
											"NomAF": oRowData["Descripción Detallada"] ? (oRowData["Descripción Detallada"].replace("\n","")).substring(0, 50) : (String(oRowData["Descripción Detallada"])).substring(0, 50),
											"Imp": oRowData["Importe"],
											"NumSer": oRowData["Número de Serie"] ? oRowData["Número de Serie"].replace("\n","") : "S/N",
											"Modelo": oRowData["Modelo"] ? oRowData["Modelo"].replace("\n","") : oRowData["Modelo"],
											"Proveedor": oRowData["Proveedor"] ? String(oRowData["Proveedor"]).replace("\n","") : "",
											"Unidades" : "PZA",
											"Pais": oRowData["País de Origen"] ? oRowData["País de Origen"].replace("\n","") : oRowData["País de Origen"]
												});
						}
						}
						i++;
						
					}while(oRowData && oRowData["Orden Interna/PEP"]);
					
					this._calculateSum("Both"); //Sumar Cantidades
					this._setTableCount(this.getOwnerComponent().getModel("Alta").getProperty("/data/").length); //Colocar Conteo
					
					MessageBox.information(this.oI18nTexts.getText("Subtring50"));
			
				} else if(aRowsData[i] && !aRowsData[i]["Orden Interna/PEP"]) {
					MessageBox.information(this.oI18nTexts.getText("noCorrectImpTemplate"));
				} else if(aRowsData[i] && aRowsData[i]["Orden Interna/PEP"] && !(aDivisions instanceof Array) ) {
					MessageBox.information(this.oI18nTexts.getText("noHeaderDataSelectedExcel"));
				}
				
				
			//Validate if all the data is full.
			//let bVisible = this._validateFields() ? true : false;
			this.getView().getModel("View").setProperty("/enableValidate", this._validateFields());
			//Set View active
			this.getView().getModel("View").setProperty("/busy", false);
			
		},
		
		_setAltaTable: function (sAltaType) {
			
			if(oFragmentPaths[sAltaType]) {  
					
				if(!this.oAltaTable.getVisible()) { 
					this.getOwnerComponent().getModel("View").setProperty("/enableTable",true);
					this.getOwnerComponent().getModel("View").setProperty("/enableFooter",true);
					//this.getView().byId("altaFooterOverFlowBar").setVisible(true);
					this._setTableCount(1); //Coloca la cantidad de Rows como texto
					}
				
				if(this.oAltaTable.getColumns().length > 0 && this.oAltaTable.getVisible()) {
					
					this.onRemoveAllRows();
					this.oAltaTable.unbindItems();
					this.oAltaTable.destroyColumns();
	
					
				}
					
					//Add Cells
					if(!oFragmentPaths[sAltaType].oFragment) {
						
						Fragment.load({id: sAltaType, type: "XML", name: oFragmentPaths[sAltaType].items, controller: this, containingView: this.getView() }).then(oFragment => {
					 		
					 		//oFragmentPaths[sAltaType].oFragment = oFragment;
					 		this.oAltaTable.bindItems( {path: "/data", model: "Alta", template: oFragment, templateShareable: false });//sap.ui.xmlfragment(oFragmentPaths[sAltaType].items, this)} );
					 		
					 	
						},this).catch(sError => console.error(sError));
						
					} else if(oFragmentPaths[sAltaType].oFragment) {
			 		
				 		this.oAltaTable.bindItems( {path: "/data", model: "Alta", template: oFragmentPaths[sAltaType].oFragment, templateShareable: false });
				 		
			 		}
			 		
			 		//Add Columns
					Fragment.load({type: "XML", name: oFragmentPaths[sAltaType].columns, controller: this, containingView: this.getView() }).then(aColumns => {
						
						aColumns.forEach(oColumn => this.oAltaTable.addColumn(oColumn),this);
						
					},this).catch(sError => console.error(sError));
				
			}
		}, 
		
		_calculateSum: function (sName) {
			
			if(sName === "Cantidad" ) {
				let iSum = this.getOwnerComponent().getModel("Alta").getProperty("/data").reduce((sumValue, currentValue) => sumValue + currentValue[sName] * 1,0);
				this.getView().byId(sName + "ColFootLab").setText(this.oI18nTexts.getText(sName + "ColFoot", iSum));
				this.getOwnerComponent().getModel("Alta").setProperty("/sum" + sName, iSum);
			}  else if(sName === "Imp") {
				let iSumImp = NumberFormat.getCurrencyInstance({groupingSeparator: ',', maxFractionDigits: 2}).format(this.getOwnerComponent().getModel("Alta").getProperty("/data").reduce((sumValue, currentValue) => {
																																														currentValue.Imp = currentValue.Imp ? currentValue.Imp : currentValue.Imp === 0 ? currentValue.Imp : 0;
																																														return sumValue + currentValue.Imp * 1;
																																														},0), "$");
				this.getOwnerComponent().getModel("Alta").setProperty("/sumImp", iSumImp);	
			}	else if(sName === "Both") {
				let iSumCantidad = this.getOwnerComponent().getModel("Alta").getProperty("/data").reduce((sumValue, currentValue) => sumValue + currentValue.Cantidad * 1,0),
					iSumImp = NumberFormat.getCurrencyInstance({groupingSeparator: ',', maxFractionDigits: 2}).format(this.getOwnerComponent().getModel("Alta").getProperty("/data").reduce((sumValue, currentValue) => {
																																														currentValue.Imp = currentValue.Imp ? currentValue.Imp : currentValue.Imp === 0 ? currentValue.Imp : 0;
																																														return sumValue + currentValue.Imp * 1;
																																														},0), "$");
				this.getView().byId("CantidadColFootLab").setText(this.oI18nTexts.getText("CantidadColFoot", iSumCantidad));
				this.getOwnerComponent().getModel("Alta").setProperty("/sumCantidad", iSumCantidad);							
				this.getView().byId("ImpColFootLab").setText(this.oI18nTexts.getText("ImpColFoot", iSumImp));
				this.getOwnerComponent().getModel("Alta").setProperty("/sumImp", iSumImp);
			}
			
		},
		
		_setTableCount: function (iCount) {
			const sPath = this.getOwnerComponent().getModel("Alta").getProperty("/TypeRequest");
			this.getView().byId("altaTableHeaderTitle").setText(this.oI18nTexts.getText(oFragmentPaths[sPath].title,iCount));               
		},
		
		//######################## Extra Methods #####################
		
		_getSocietyCatalog: function (sUserId) {
			
			this.getOwnerComponent().getModel("AssetsCatalogs").read("/ApplicantSet",{
				filters: [new Filter("UserId", "EQ", sUserId)],
				urlParameters: {"$select": "SocietyCode,PlantCode"},
				success: function (oData, oResponse) {
					if(oData.results.length > 0) {
						let aSocietyFilters = [];
							
						oData.results.forEach(oData => {
							aSocietyFilters.push(new Filter("SocietyCode", "EQ", oData.SocietyCode));
							aPlantsFilters.push(new Filter("PlantCode", "EQ", oData.PlantCode));
						});
						
						this.getView().byId("altaSociedad").bindItems({path: '/SocietySet', model: 'AssetsCatalogs', templateShareable: false, 
						filters: aSocietyFilters,
						template: new ListItem({text: "{AssetsCatalogs>Description} ({AssetsCatalogs>SocietyCode})", 
											key: "{AssetsCatalogs>SocietyCode}",
											additionalText: "{AssetsCatalogs>SocietyCode}"
											})
						});
					} else {
						//
					}
				}.bind(this),
				error: oError => MessageBox.error(this.getOwnerComponent()._parseErrorText(oError))
			});
	
		},
		
		/* Creación de un modelo apartir de un Get
		*
		*/
		
		loadEntity: function (dataSource, model, entity, filters, oControl){
			//Put Busy the control.
			oControl ? oControl.setBusy(true) : null;
		this.getOwnerComponent().getModel(dataSource).read(entity,{
				filters: filters,
				success: function (oData, oResponse) {
					
					if(!oControl) {
						this.getOwnerComponent().getModel(model).setData(oData.results);
						oData.results.length === 0 ? MessageBox.error(this.oI18nTexts.getText("MSGNoDataFor", model)) : null;
					}  else if (oData.results.length > 0 && oControl){
						oControl.setBusy(false);
						oControl.setModel(new JSONModel(oData.results), model);
						oControl.setShowValueHelp ? oControl.setShowValueHelp(true) : null;         
						oControl.setShowSuggetions ? oControl.setShowSuggetions(true) : null;
					} else if (oData.results.length === 0 && oControl ) {
						oControl.setBusy(false);
						oControl.setModel(new JSONModel(oData.results), model);
						oControl.setShowValueHelp ? oControl.setShowValueHelp(false) : null;         
						oControl.setShowSuggetions ? oControl.setShowSuggetions(false) : null;
					}
					
				}.bind(this),
				
				error: function (oError) {  
							oControl ? oControl.setBusy(false) : null;
							MessageBox.error(this.getOwnerComponent()._parseErrorText(oError));
						}.bind(this)
			});
		},
		
		_validateFields: function () {
			
			const aData = Object.values(this.getOwnerComponent().getModel("Alta").getData());
			let	i = 0, j = 0, bFull = true, aSAPData = [];
		
			do{
				
				if(!aData[i] || (aData[i] && aData[i] instanceof Array && aData[i].length < 1))  {
					bFull = false;
				} else if( aData[i] && aData[i] instanceof Array && aData[i].length > 0 ) {
					
					aData[i].forEach(oSapData => {
						j=0;
						
						aSAPData = Object.values(oSapData);
							do {
								if(this.getOwnerComponent().getModel("Alta").getProperty("/TypeRequest") === 'CP' && (Object.keys(oSapData)[j]==='Modelo' || Object.keys(oSapData)[j]==='NumSer') ){
									null;
								}else{
									if(!aSAPData[j]) {
										bFull = false;
									}	
								}
								j++;
							}while(bFull && j < aSAPData.length);
					});
					
				
					
				}
				
				i++;
				
			}while(bFull && i < aData.length);
			
			return bFull;
		},
		
		
		//###############################################################
		
		//######################### To SAP Methods #######################
		
		onValidateTask: function (oEvent) {
			
			let oPayload = JSON.parse(
								JSON.stringify(
									{ ICompcode: this.getOwnerComponent().getModel("Alta").getProperty("/societyCode"),
									 ITest: 'X',
									 IProceso: this.getOwnerComponent().getModel("Alta").getProperty("/ProcessType"),
									 ITipoSolicitud: this.getOwnerComponent().getModel("Alta").getProperty("/TypeRequestText"),
									 Assets: this.getOwnerComponent().getModel("Alta").getProperty("/data/")
									}
											)
							);
	
			
			this.getOwnerComponent().getModel("API_AF").create("/H_APIAFAltaSet", oPayload ,{
				success: function(oData) {
					
					if(!oData.EAfFlag) {
						MessageBox.success(this.oI18nTexts.getText("MSGSuccVal"));
						this.getOwnerComponent().getModel("View").setProperty("/enableCreate", true);
						this.getOwnerComponent().getModel("View").setProperty("/alreadyValidate", true);
						this.getOwnerComponent().getModel("View").setProperty("/msgColumnVisible", false);
					} else {
						oData.Assets.results.length === 1 ? MessageBox.error(oData.Assets.results[0].Mensaje) : 
															MessageBox.error(this.oI18nTexts.getText("MSGFailedVal"));
						this.getOwnerComponent().getModel("View").setProperty("/msgColumnVisible", true);
						oData.Assets.results.forEach((oAsset, iIndex) => {
							oAsset.Mensaje ? 
							this.getOwnerComponent().getModel("Alta").setProperty("/data/" + iIndex + "/Mensaje", oAsset.Mensaje) : null;
						},this);
					}
					
				}.bind(this),
				error: function (oError) { 
									this.getOwnerComponent()._parseErrorText(oError);
									}.bind(this)
			});
		
			
			
		},
		//################################################################
		
		//############################# WorkFlow #########################
		
		_getWFApprovers: function (aFilters) {
			this.loadEntity("AssetsCatalogs", "Accountable", "/AccountableSet", aFilters);
			this.loadEntity("AssetsCatalogs", "AdminChief", "/AdminChiefSet", aFilters);
			this.loadEntity("AssetsCatalogs", "PlantManager", "/PlantManagerSet", aFilters);
			this.loadEntity("AssetsCatalogs", "Comptroller", "/ComptrollerSet", aFilters);
			this.loadEntity("AssetsCatalogs", "OSAssets", "/OSAssetsSet", aFilters);
		},
		
		//Obtener token del workflow para poder crear la instancia
		rec_token: function () {
			var xhr = new XMLHttpRequest();
			var token;
			xhr.addEventListener("readystatechange", function () {
				if (this.readyState === 4) {
					token = this.getResponseHeader("x-csrf-token");
				}
			});

			xhr.open("GET", "/bpmworkflowruntime/workflow-service/rest/v1/xsrf-token", false);
			xhr.setRequestHeader("X-CSRF-Token", "Fetch");
			xhr.setRequestHeader("accept", "application/json");
			xhr.send();
			return token;
		},
		
		removeFieldsJSON: function (oData){
			if(typeof oData === 'object'){
				if (Object.keys(oData).length>0){
					if (oData.hasOwnProperty("d")){
						oData = oData.d.results;
					}
					oData.forEach(function (record){
						delete record.__metadata;	
					});
				}
			} else {
				if (oData.length>0){
					oData.forEach(function (record){
						delete record.__metadata;	
					});
				}
			}
			return oData;
		},
		
	
		//Crear instancia de workflow
		crear_instancia_wf: async function () {
			
			var xhr = new XMLHttpRequest();
			var that = this;
			
			var accountableApprovers = this.removeFieldsJSON(this.getOwnerComponent().getModel("Accountable").getData()),
			adminChiefApprovers = this.removeFieldsJSON(this.getOwnerComponent().getModel("AdminChief").getData()),
			plantManagerApprovers = this.removeFieldsJSON(this.getOwnerComponent().getModel("PlantManager").getData()),
			comptrollerApprovers = this.removeFieldsJSON(this.getOwnerComponent().getModel("Comptroller").getData()),
			osAssetsApprovers = this.removeFieldsJSON(this.getOwnerComponent().getModel("OSAssets").getData()),
			oSubjects = this.removeFieldsJSON(this.getOwnerComponent().getModel("Subjects").getData());
			
			//Formar payload para instancia de workflow
			var rdata = JSON.stringify({
				"definitionId": "create_wfassets",
				"context": {
					"approvals": {
						"accountable": accountableApprovers,
						"adminChief": adminChiefApprovers,
						"plantManager": plantManagerApprovers,
						"comptroller": comptrollerApprovers,
						"osAssets": osAssetsApprovers,
					},
					"data": this.getView().getModel("Alta").getProperty("/data"),
					"nosapdata": this.getView().getModel("Alta").getData(),//nosapdata,
					"environment": window.location.hostname.split(".")[0].split("-")[1],
					"subjects": oSubjects,
					"level" : 1
				}
			});
			//Envío de solicitud
			xhr.addEventListener("readystatechange", function () {
				if (this.readyState === 4) {
					var vjson = this.responseText;
					//Notificación si la solicitud fue enviada corréctamente
					if (this.status === 201) {
						MessageBox.show(
							"Solicitud enviada.", {
								icon: sap.m.MessageBox.Icon.SUCCESS,
								actions: [sap.m.MessageBox.Action.OK]
							}
						);
						//Limpiar pantalla
						that.getOwnerComponent().restartView();
						that.getOwnerComponent().getModel("Alta").dataLoaded().then(oEvent => {
							that.getOwnerComponent()._setUserInfo();
							that._getSocietyCatalog(that.getOwnerComponent().getModel("User").getProperty("/name"));
							that.getView().byId("altaRequester").setSelectedKey(that.getOwnerComponent().getModel("Alta").getProperty("/Requester"));
						},that);
						//
						
					}
				}
			});
			xhr.open("POST", "/bpmworkflowruntime/workflow-service/rest/v1/workflow-instances", true);
			xhr.setRequestHeader("X-CSRF-Token", await this.rec_token());
			xhr.setRequestHeader("content-type", "application/json");
			xhr.send(rdata);

		},
		
		_getWFData: function (sSolNum) {
			this.getOwnerComponent().getModel("WF_BTP").loadData("/bpmworkflowruntime/workflow-service/rest/v1/workflow-instances/" + sSolNum + "/context").then(oEvent => {
				this.getOwnerComponent().getModel("Alta").setData(this.getOwnerComponent().getModel("WF_BTP").getProperty("/nosapdata"));
				
				let bVisible = this._validateFields() ? true : false,
					sAltaType = this.getOwnerComponent().getComponentData().startupParameters.Tipo_Solicitud[0];
				this.getView().getModel("View").setProperty("/enableValidate", bVisible);
				this.getView().getModel("View").setProperty("/enableCreate", bVisible);
				//Set Table Alta
				 this._setAltaTable(oFragmentPathsText[sAltaType]);
				 
				 //Generate Catalogs
				 this.getView().byId("altaSociedad").fireChange();
				 this.getView().byId("altaPlanta").fireChange();
			},this
				).catch(oError => MessageBox.error(this.getOwnerComponent()._parseErrorText(oError)),this);
		},
		
	
		
		//############################TOOLS#################################
		
		
		
	});
});