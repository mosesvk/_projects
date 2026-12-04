// Data Model and Business Logic Classes
class DataStore {
  constructor() {
    this.generalData = {};
    this.cashData = {};
    this.assetData = {};
    this.incomeData = {};
    this.expenseData = {};
    this.miscData = {};
  }

  // Save all data categories to localStorage
  saveAllToLocalStorage() {
    localStorage.setItem("generalData", JSON.stringify(this.generalData));
    localStorage.setItem("cashData", JSON.stringify(this.cashData));
    localStorage.setItem("assetData", JSON.stringify(this.assetData));
    localStorage.setItem("incomeData", JSON.stringify(this.incomeData));
    localStorage.setItem("expenseData", JSON.stringify(this.expenseData));
    localStorage.setItem("miscData", JSON.stringify(this.miscData));
  }

  // Clear all data from memory and localStorage
  clear() {
    this.generalData = {};
    this.cashData = {};
    this.assetData = {};
    this.incomeData = {};
    this.expenseData = {};
    this.miscData = {};
    
    // Also clear localStorage
    localStorage.removeItem("generalData");
    localStorage.removeItem("cashData");
    localStorage.removeItem("assetData");
    localStorage.removeItem("incomeData");
    localStorage.removeItem("expenseData");
    localStorage.removeItem("miscData");
  }

  // Get a reference to the appropriate data object based on category
  getDataCategory(category) {
    switch (category) {
      case "general":
        return this.generalData;
      case "cash":
        return this.cashData;
      case "asset":
        return this.assetData;
      case "income":
        return this.incomeData;
      case "expense":
        return this.expenseData;
      case "misc":
        return this.miscData;
      default:
        throw new Error(`Unknown data category: ${category}`);
    }
  }

  // Insert data into the appropriate data structure
  insertData(
    category,
    type,
    year,
    dataKey,
    record,
    child,
    dynamicValueClientPeer,
    name
  ) {
    const targetData = this.getDataCategory(category);

    // Get the value from the record or default to 0
    const innerData =
      !child || child == 0
        ? 0
        : record.querySelector(child)?.innerHTML.trim().length > 0
        ? record.querySelector(child).innerHTML.trim()
        : 0;

    if (type === "client") {
      this.insertClientData(
        targetData,
        dataKey,
        year,
        innerData,
        record,
        dynamicValueClientPeer
      );
    } else {
      this.insertPeerData(
        targetData,
        dataKey,
        year,
        innerData,
        record,
        dynamicValueClientPeer,
        name
      );
    }
  }

  // Insert client data with benchmark if available
  insertClientData(targetData, dataKey, year, value, record, benchmarkField) {
    if (!targetData[dataKey]) {
      targetData[dataKey] = {};
    }

    if (!targetData[dataKey][year]) {
      targetData[dataKey][year] = {};
    }

    targetData[dataKey][year].value = value;

    // Add benchmark if available
    if (benchmarkField) {
      const benchmark = record
        .querySelector(benchmarkField)
        ?.textContent.trim();
      targetData[dataKey][year].benchmark = benchmark;
    }
  }

  // Insert peer data with proper organization for calculating averages
  insertPeerData(targetData, dataKey, year, value, record, yesNoField, name) {
    // Check if the yesNo field value is "Yes"
    const shouldInclude =
      yesNoField === "Yes" ||
      (yesNoField &&
        record.querySelector(yesNoField)?.textContent.trim() === "Yes");

    if (shouldInclude) {
      // Initialize data structures if they don't exist
      if (!targetData[dataKey]) {
        targetData[dataKey] = {};
      }

      if (!targetData[dataKey][year]) {
        targetData[dataKey][year] = [];
      }

      // Add value to the year array
      targetData[dataKey][year].push(value);

      // If name is provided, organize by name as well (for weighted averages)
      if (name) {
        if (!targetData[dataKey][name]) {
          targetData[dataKey][name] = {};
        }

        if (!targetData[dataKey][name]["total"]) {
          targetData[dataKey][name]["total"] = [];
        }

        if (!targetData[dataKey][name][year]) {
          targetData[dataKey][name][year] = [];
        }

        targetData[dataKey][name]["total"].push(value);
        targetData[dataKey][name][year].push(value);
      }

      // Always add to "total" if we're including this value
      if (!targetData[dataKey]["total"]) {
        targetData[dataKey]["total"] = [];
      }

      targetData[dataKey]["total"].push(value);
    }
  }
}

class DataProcessor {
  constructor(dataStore) {
    this.dataStore = dataStore;
  }

  // Process data for all categories
  processAllData(years, recordsPeer, recordsClient) {
    this.processGeneralData(years, recordsPeer, recordsClient);
    this.processCashData(years, recordsPeer, recordsClient);
    this.processAssetData(years, recordsPeer, recordsClient);
    this.processIncomeData(years, recordsPeer, recordsClient);
    this.processExpenseData(years, recordsPeer, recordsClient);
    this.processMiscData(years, recordsPeer, recordsClient);

    // Save all data to localStorage at once
    this.dataStore.saveAllToLocalStorage();
  }

  // GENERAL DATA PROCESSING
  processGeneralData(years, recordsPeer, recordsClient) {
    years.forEach((year) => {
      const filteredPeerRecords = this.filterRecordsByYear(recordsPeer, year);
      const filteredClientRecords = this.filterRecordsByYear(
        recordsClient,
        year
      );

      // Process peer records
      filteredPeerRecords.forEach((record) => {
        // givingUnits
        this.dataStore.insertData(
          "general",
          "peer",
          year,
          "givingUnits_Peer",
          record,
          "0"
        );

        // missionaryUnit
        this.dataStore.insertData(
          "general",
          "peer",
          year,
          "missionaryUnit_Peer",
          record,
          "0"
        );

        // numberOfEmployeesFTE
        this.dataStore.insertData(
          "general",
          "peer",
          year,
          "numberOfEmployeesFTE_Peer",
          record,
          "0"
        );

        // itExpenses
        this.dataStore.insertData(
          "general",
          "peer",
          year,
          "itExpenses_Peer",
          record,
          "c01_04_ratio_it_expenses",
          "c01_04_yes_no_it_expenses"
        );
      });

      // Process client records
      filteredClientRecords.forEach((record) => {
        // givingUnits
        this.dataStore.insertData(
          "general",
          "client",
          year,
          "givingUnits_Client",
          record,
          "c01_01_ratio_giving_units"
        );

        // missionaryUnit
        this.dataStore.insertData(
          "general",
          "client",
          year,
          "missionaryUnit_Client",
          record,
          "c01_02_ratio_missionary_unit"
        );

        // numberOfEmployeesFTE
        this.dataStore.insertData(
          "general",
          "client",
          year,
          "numberOfEmployeesFTE_Client",
          record,
          "c01_03_ratio_number_of_employees_fte"
        );

        // itExpenses
        this.dataStore.insertData(
          "general",
          "client",
          year,
          "itExpenses_Client",
          record,
          "c01_04_ratio_it_expenses"
        );

        // Net assets data
        this.dataStore.insertData(
          "general",
          "client",
          year,
          "netAssetsWithoutDonorRestrictions_Client",
          record,
          "_01__03na___01_net_assets_without_donor_restrictions"
        );
        this.dataStore.insertData(
          "general",
          "client",
          year,
          "netAssetsWithDonorRestrictionsSum_Client",
          record,
          "_01__03na___03a_net_assets_with_donor_restrictions_sum"
        );

        this.dataStore.insertData(
          "general",
          "client",
          year,
          "changeInNetAssets_Client",
          record,
          "_02_04change___03_change_in_net_assets_with_and_wo_donor_restriction_sum"
        );
      });
    });
  }

  // CASH DATA PROCESSING
  processCashData(years, recordsPeer, recordsClient) {
    years.forEach((year) => {
      const filteredPeerRecords = this.filterRecordsByYear(recordsPeer, year);
      const filteredClientRecords = this.filterRecordsByYear(
        recordsClient,
        year
      );

      // Process peer records for cash metrics
      filteredPeerRecords.forEach((record) => {
        // Days Cash on Hand
        this.dataStore.insertData(
          "cash",
          "peer",
          year,
          "daysCashOnHand_Peer",
          record,
          "c02_01_ratio_days_cash_on_hand",
          "c02_01_yes_no_days_cash_on_hand"
        );
        this.dataStore.insertData(
          "cash",
          "peer",
          year,
          "cashAndCashEquivalents",
          record,
          "_01__01ass___01_cash_and_cash_equivalents",
          "c02_01_yes_no_days_cash_on_hand",
          "daysCashOnHand"
        );
        this.dataStore.insertData(
          "cash",
          "peer",
          year,
          "totalExpenses",
          record,
          "_02_03exp___05_total_expenses",
          "c02_01_yes_no_days_cash_on_hand",
          "daysCashOnHand"
        );
        this.dataStore.insertData(
          "cash",
          "peer",
          year,
          "depreciationAndAmortization",
          record,
          "_04_01fexp___06_depreciation_and_amortization",
          "c02_01_yes_no_days_cash_on_hand",
          "daysCashOnHand"
        );

        // Days Expenses in Unrestricted NA
        this.dataStore.insertData(
          "cash",
          "peer",
          year,
          "daysExpensesInUnrestrictedNA_Peer",
          record,
          "c02_02_ratio_days_expenses_in_unrestricted_na",
          "c02_02_yes_no_days_expenses_in_unrestricted_na"
        );
        this.dataStore.insertData(
          "cash",
          "peer",
          year,
          "netAssetsWithoutDR",
          record,
          "_01__03na___01_net_assets_without_donor_restrictions",
          "c02_02_yes_no_days_expenses_in_unrestricted_na",
          "daysExpensesInUnrestrictedNA"
        );
        this.dataStore.insertData(
          "cash",
          "peer",
          year,
          "totalExpenses",
          record,
          "_02_03exp___05_total_expenses",
          "c02_02_yes_no_days_expenses_in_unrestricted_na",
          "daysExpensesInUnrestrictedNA"
        );

        // Days Expenses in Unrestricted NA excluding PPE
        this.dataStore.insertData(
          "cash",
          "peer",
          year,
          "daysExpensesInUnrestrictedNA_excludingPPE_Peer",
          record,
          "c02_02a_ratio_days_expenses_in_unrestricted_na_less_ppe",
          "c02_02a_yes_no_days_expenses_in_unrestricted_na_less_ppe"
        );
        this.dataStore.insertData(
          "cash",
          "peer",
          year,
          "netAssetsWithoutDR",
          record,
          "_01__03na___01_net_assets_without_donor_restrictions",
          "c02_02a_yes_no_days_expenses_in_unrestricted_na_less_ppe",
          "daysExpensesInUnrestrictedNA_excludingPPE"
        );
        this.dataStore.insertData(
          "cash",
          "peer",
          year,
          "propertyPlantAndEquipment",
          record,
          "_01__01ass___09_property__plant_and_equipment",
          "c02_02a_yes_no_days_expenses_in_unrestricted_na_less_ppe",
          "daysExpensesInUnrestrictedNA_excludingPPE"
        );
        this.dataStore.insertData(
          "cash",
          "peer",
          year,
          "notesPayable",
          record,
          "_01__02liab___02_notes_payable",
          "c02_02a_yes_no_days_expenses_in_unrestricted_na_less_ppe",
          "daysExpensesInUnrestrictedNA_excludingPPE"
        );
        this.dataStore.insertData(
          "cash",
          "peer",
          year,
          "totalExpenses",
          record,
          "_02_03exp___05_total_expenses",
          "c02_02a_yes_no_days_expenses_in_unrestricted_na_less_ppe",
          "daysExpensesInUnrestrictedNA_excludingPPE"
        );

        // Days Expenses in NA with DR
        this.dataStore.insertData(
          "cash",
          "peer",
          year,
          "daysExpensesInNAwithDR_Peer",
          record,
          "c02_03_ratio_days_expenses_in_net_assets_with_dr",
          "c02_03_yes_no_days_expenses_in_net_assets_with_dr"
        );
        this.dataStore.insertData(
          "cash",
          "peer",
          year,
          "netAssetsWithDRByPurposeOrTime",
          record,
          "_01__03na___02_net_assets_with_donor_restrictions_by_purpose_or_time",
          "c02_03_yes_no_days_expenses_in_net_assets_with_dr",
          "daysExpensesInNAwithDR"
        );
        this.dataStore.insertData(
          "cash",
          "peer",
          year,
          "netAssetsWithDRInPerpetuity",
          record,
          "_01__03na___03_net_assets_with_donor_restrictions_in_perpetuity",
          "c02_03_yes_no_days_expenses_in_net_assets_with_dr",
          "daysExpensesInNAwithDR"
        );
        this.dataStore.insertData(
          "cash",
          "peer",
          year,
          "totalExpenses",
          record,
          "_02_03exp___05_total_expenses",
          "c02_03_yes_no_days_expenses_in_net_assets_with_dr",
          "daysExpensesInNAwithDR"
        );

        // Days Expenses in NA with DR excluding PPE
        this.dataStore.insertData(
          "cash",
          "peer",
          year,
          "daysExpensesInNAwithDR_excludingPPE_Peer",
          record,
          "c02_04_ratio_days_expenses_in_net_assets_with_dr_excluding_ppe",
          "c02_04_yes_no_days_expenses_in_net_assets_with_dr_excluding_ppe"
        );
        this.dataStore.insertData(
          "cash",
          "peer",
          year,
          "netAssetsWithDRByPurposeOrTime",
          record,
          "_01__03na___02_net_assets_with_donor_restrictions_by_purpose_or_time",
          "c02_04_yes_no_days_expenses_in_net_assets_with_dr_excluding_ppe",
          "daysExpensesInNAwithDR_excludingPPE"
        );
        this.dataStore.insertData(
          "cash",
          "peer",
          year,
          "netAssetsWithDRInPerpetuity",
          record,
          "_01__03na___03_net_assets_with_donor_restrictions_in_perpetuity",
          "c02_04_yes_no_days_expenses_in_net_assets_with_dr_excluding_ppe",
          "daysExpensesInNAwithDR_excludingPPE"
        );
        this.dataStore.insertData(
          "cash",
          "peer",
          year,
          "propertyPlantAndEquipment",
          record,
          "_01__01ass___09_property__plant_and_equipment",
          "c02_04_yes_no_days_expenses_in_net_assets_with_dr_excluding_ppe",
          "daysExpensesInNAwithDR_excludingPPE"
        );
        this.dataStore.insertData(
          "cash",
          "peer",
          year,
          "notesPayable",
          record,
          "_01__02liab___02_notes_payable",
          "c02_04_yes_no_days_expenses_in_net_assets_with_dr_excluding_ppe",
          "daysExpensesInNAwithDR_excludingPPE"
        );
        this.dataStore.insertData(
          "cash",
          "peer",
          year,
          "totalExpenses",
          record,
          "_02_03exp___05_total_expenses",
          "c02_04_yes_no_days_expenses_in_net_assets_with_dr_excluding_ppe",
          "daysExpensesInNAwithDR_excludingPPE"
        );

        // Liquidity Funds Available
        this.dataStore.insertData(
          "cash",
          "peer",
          year,
          "liquidityFundsAvailable_Peer",
          record,
          "c02_05_ratio_liquidity_funds_available",
          "c02_05_yes_no_liquidity_funds_available"
        );
        this.dataStore.insertData(
          "cash",
          "peer",
          year,
          "totalAssets",
          record,
          "_01__01ass___10_total_assets",
          "c02_05_yes_no_liquidity_funds_available",
          "liquidityFundsAvailable"
        );
        this.dataStore.insertData(
          "cash",
          "peer",
          year,
          "propertyPlantAndEquipment",
          record,
          "_01__01ass___09_property__plant_and_equipment",
          "c02_05_yes_no_liquidity_funds_available",
          "liquidityFundsAvailable"
        );
        this.dataStore.insertData(
          "cash",
          "peer",
          year,
          "totalLiabilities",
          record,
          "_01__02liab___05_total_liabilities",
          "c02_05_yes_no_liquidity_funds_available",
          "liquidityFundsAvailable"
        );

        // Liquidity Ratio
        this.dataStore.insertData(
          "cash",
          "peer",
          year,
          "liquidityRatio_Peer",
          record,
          "c02_06_ratio_financial_assets_available_in_next_fy_to_fund_annual_expenditures",
          "c02_06_yes_no_financial_assets_available_in_next_fy_to_fund_annual_expenditures"
        );
        this.dataStore.insertData(
          "cash",
          "peer",
          year,
          "financialAssetsAvailablePerLiquidity",
          record,
          "_05_01liquid___01_financial_assets_available_per_liquidity_fn",
          "c02_06_yes_no_financial_assets_available_in_next_fy_to_fund_annual_expenditures",
          "liquidityRatio"
        );
        this.dataStore.insertData(
          "cash",
          "peer",
          year,
          "totalExpenses",
          record,
          "_02_03exp___05_total_expenses",
          "c02_06_yes_no_financial_assets_available_in_next_fy_to_fund_annual_expenditures",
          "liquidityRatio"
        );

        // Financial Assets Available FY
        this.dataStore.insertData(
          "cash",
          "peer",
          year,
          "financialAssetsAvailableFY_Peer",
          record,
          "c02_06_ratio_financial_assets_available_in_next_fy_to_fund_annual_expenditures",
          "c02_06_yes_no_financial_assets_available_in_next_fy_to_fund_annual_expenditures"
        );
        this.dataStore.insertData(
          "cash",
          "peer",
          year,
          "financialAssetsAvailablePerLiquidity",
          record,
          "_05_01liquid___01_financial_assets_available_per_liquidity_fn",
          "c02_06_yes_no_financial_assets_available_in_next_fy_to_fund_annual_expenditures",
          "financialAssetsAvailableFY"
        );
        this.dataStore.insertData(
          "cash",
          "peer",
          year,
          "totalExpenses",
          record,
          "_02_03exp___05_total_expenses",
          "c02_06_yes_no_financial_assets_available_in_next_fy_to_fund_annual_expenditures",
          "financialAssetsAvailableFY"
        );

        // Days Financial Assets On Hand
        this.dataStore.insertData(
          "cash",
          "peer",
          year,
          "daysFinancialAssetsOnHand_Peer",
          record,
          "c02_07_ratio_days_financial_assets_on_hand_to_fund_expenditures",
          "c02_07_yes_no_days_financial_assets_on_hand_to_fund_expenditures"
        );
        this.dataStore.insertData(
          "cash",
          "peer",
          year,
          "financialAssetsAvailablePerLiquidity",
          record,
          "_05_01liquid___01_financial_assets_available_per_liquidity_fn",
          "c02_07_yes_no_days_financial_assets_on_hand_to_fund_expenditures",
          "daysFinancialAssetsOnHand"
        );
        this.dataStore.insertData(
          "cash",
          "peer",
          year,
          "totalExpenses",
          record,
          "_02_03exp___05_total_expenses",
          "c02_07_yes_no_days_financial_assets_on_hand_to_fund_expenditures",
          "daysFinancialAssetsOnHand"
        );

        // Current Ratio
        this.dataStore.insertData(
          "cash",
          "peer",
          year,
          "currentRatio_Peer",
          record,
          "c02_08_ratio_current_ratio",
          "c02_08_yes_no_current_ratio"
        );
        this.dataStore.insertData(
          "cash",
          "peer",
          year,
          "totalAssets",
          record,
          "_01__01ass___10_total_assets",
          "c02_08_yes_no_current_ratio",
          "currentRatio"
        );
        this.dataStore.insertData(
          "cash",
          "peer",
          year,
          "cashAndCashEquivalents",
          record,
          "_01__01ass___02_cash___cash_equivalents_held_for_long_term",
          "c02_08_yes_no_current_ratio",
          "currentRatio"
        );
        this.dataStore.insertData(
          "cash",
          "peer",
          year,
          "investments",
          record,
          "_01__01ass___03_investments",
          "c02_08_yes_no_current_ratio",
          "currentRatio"
        );
        this.dataStore.insertData(
          "cash",
          "peer",
          year,
          "longTermLiabilities",
          record,
          "_01__02liab___04_long_term_liabilities",
          "c02_08_yes_no_current_ratio",
          "currentRatio"
        );
        this.dataStore.insertData(
          "cash",
          "peer",
          year,
          "propertyPlantAndEquipment",
          record,
          "_01__01ass___09_property__plant_and_equipment",
          "c02_08_yes_no_current_ratio",
          "currentRatio"
        );
        this.dataStore.insertData(
          "cash",
          "peer",
          year,
          "totalLiabilities",
          record,
          "_01__02liab___05_total_liabilities",
          "c02_08_yes_no_current_ratio",
          "currentRatio"
        );
        this.dataStore.insertData(
          "cash",
          "peer",
          year,
          "notesPayable",
          record,
          "_01__02liab___02_notes_payable",
          "c02_08_yes_no_current_ratio",
          "currentRatio"
        );

        // Total Coverage Ratio
        this.dataStore.insertData(
          "cash",
          "peer",
          year,
          "totalCoverageRatio_Peer",
          record,
          "c02_09_ratio_total_coverage_ratio",
          "c02_09_yes_no_total_coverage_ratio"
        );
        this.dataStore.insertData(
          "cash",
          "peer",
          year,
          "totalAssets",
          record,
          "_01__01ass___10_total_assets",
          "c02_09_yes_no_total_coverage_ratio",
          "totalCoverageRatio"
        );
        this.dataStore.insertData(
          "cash",
          "peer",
          year,
          "totalLiabilities",
          record,
          "_01__02liab___05_total_liabilities",
          "c02_09_yes_no_total_coverage_ratio",
          "totalCoverageRatio"
        );

        // Assets Without PPE To Liabilities Without Debt
        this.dataStore.insertData(
          "cash",
          "peer",
          year,
          "assetsWithoutPpeToLiabilitiesWithoutDebt_Peer",
          record,
          "c02_09a_ratio_coverage_ratio_wo_ppe_and_debt",
          "c02_09a_yes_no_coverage_ratio_wo_ppe_and_debt"
        );
        this.dataStore.insertData(
          "cash",
          "peer",
          year,
          "totalAssets",
          record,
          "_01__01ass___10_total_assets",
          "c02_09a_yes_no_coverage_ratio_wo_ppe_and_debt",
          "assetsWithoutPpeToLiabilitiesWithoutDebt"
        );
        this.dataStore.insertData(
          "cash",
          "peer",
          year,
          "propertyPlantAndEquipment",
          record,
          "_01__01ass___09_property__plant_and_equipment",
          "c02_09a_yes_no_coverage_ratio_wo_ppe_and_debt",
          "assetsWithoutPpeToLiabilitiesWithoutDebt"
        );
        this.dataStore.insertData(
          "cash",
          "peer",
          year,
          "totalLiabilities",
          record,
          "_01__02liab___05_total_liabilities",
          "c02_09a_yes_no_coverage_ratio_wo_ppe_and_debt",
          "assetsWithoutPpeToLiabilitiesWithoutDebt"
        );
        this.dataStore.insertData(
          "cash",
          "peer",
          year,
          "notesPayable",
          record,
          "_01__02liab___02_notes_payable",
          "c02_09a_yes_no_coverage_ratio_wo_ppe_and_debt",
          "assetsWithoutPpeToLiabilitiesWithoutDebt"
        );

        // Liquidity Assets Available Cover
        this.dataStore.insertData(
          "cash",
          "peer",
          year,
          "liquidityAssetsAvailableCover_Peer",
          record,
          "c02_05a_ratio_liquidity___assets_available_to_cover_liab_and_restricted_na",
          "c02_05a_yew_no_liquidity___assets_available_to_cover_liab_and_restricted_na"
        );
        this.dataStore.insertData(
          "cash",
          "peer",
          year,
          "totalAssets",
          record,
          "_01__01ass___10_total_assets",
          "c02_05a_yew_no_liquidity___assets_available_to_cover_liab_and_restricted_na",
          "liquidityAssetsAvailableCover"
        );
        this.dataStore.insertData(
          "cash",
          "peer",
          year,
          "propertyPlantAndEquipment",
          record,
          "_01__01ass___09_property__plant_and_equipment",
          "c02_05a_yew_no_liquidity___assets_available_to_cover_liab_and_restricted_na",
          "liquidityAssetsAvailableCover"
        );
        this.dataStore.insertData(
          "cash",
          "peer",
          year,
          "totalLiabilities",
          record,
          "_01__02liab___05_total_liabilities",
          "c02_05a_yew_no_liquidity___assets_available_to_cover_liab_and_restricted_na",
          "liquidityAssetsAvailableCover"
        );
        this.dataStore.insertData(
          "cash",
          "peer",
          year,
          "netAssetsWithDRByPurposeOrTime",
          record,
          "_01__03na___02_net_assets_with_donor_restrictions_by_purpose_or_time",
          "c02_05a_yew_no_liquidity___assets_available_to_cover_liab_and_restricted_na",
          "liquidityAssetsAvailableCover"
        );
        this.dataStore.insertData(
          "cash",
          "peer",
          year,
          "netAssetsWithDRInPerpetuity",
          record,
          "_01__03na___03_net_assets_with_donor_restrictions_in_perpetuity",
          "c02_05a_yew_no_liquidity___assets_available_to_cover_liab_and_restricted_na",
          "liquidityAssetsAvailableCover"
        );
        this.dataStore.insertData(
          "cash",
          "peer",
          year,
          "netAssetsWithDonorRestrictionsSum",
          record,
          "c02_04_ratio_days_expenses_in_net_assets_with_dr_excluding_ppe",
          "c02_05a_yew_no_liquidity___assets_available_to_cover_liab_and_restricted_na",
          "liquidityAssetsAvailableCover"
        );

        // Cash Flow Trends
        this.dataStore.insertData(
          "cash",
          "peer",
          year,
          "cashFlowsTrendFinancing_Peer",
          record,
          "0"
        );
        this.dataStore.insertData(
          "cash",
          "peer",
          year,
          "cashFlowsTrendInvesting_Peer",
          record,
          "0"
        );
        this.dataStore.insertData(
          "cash",
          "peer",
          year,
          "cashFlowsTrendOperating_Peer",
          record,
          "0"
        );
        this.dataStore.insertData(
          "cash",
          "peer",
          year,
          "cashFlowsTrendTotal_Peer",
          record,
          "0"
        );
      });

      // Process client records for cash metrics
      filteredClientRecords.forEach((record) => {
        // Days Cash on Hand
        this.dataStore.insertData(
          "cash",
          "client",
          year,
          "daysCashOnHand_Client",
          record,
          "c02_01_ratio_days_cash_on_hand"
        );

        // Days Expenses in Unrestricted NA
        this.dataStore.insertData(
          "cash",
          "client",
          year,
          "daysExpensesInUnrestrictedNA_Client",
          record,
          "c02_02_ratio_days_expenses_in_unrestricted_na"
        );

        // Days Expenses in Unrestricted NA excluding PPE
        this.dataStore.insertData(
          "cash",
          "client",
          year,
          "daysExpensesInUnrestrictedNA_excludingPPE_Client",
          record,
          "c02_02a_ratio_days_expenses_in_unrestricted_na_less_ppe"
        );

        // Days Expenses in NA with DR
        this.dataStore.insertData(
          "cash",
          "client",
          year,
          "daysExpensesInNAwithDR_Client",
          record,
          "c02_03_ratio_days_expenses_in_net_assets_with_dr"
        );

        // Days Expenses in NA with DR excluding PPE
        this.dataStore.insertData(
          "cash",
          "client",
          year,
          "daysExpensesInNAwithDR_excludingPPE_Client",
          record,
          "c02_04_ratio_days_expenses_in_net_assets_with_dr_excluding_ppe"
        );

        // Liquidity Funds Available
        this.dataStore.insertData(
          "cash",
          "client",
          year,
          "liquidityFundsAvailable_Client",
          record,
          "c02_05_ratio_liquidity_funds_available"
        );

        // Liquidity Ratio
        this.dataStore.insertData(
          "cash",
          "client",
          year,
          "liquidityRatio_Client",
          record,
          "c02_06_ratio_financial_assets_available_in_next_fy_to_fund_annual_expenditures"
        );

        // Financial Assets Available FY
        this.dataStore.insertData(
          "cash",
          "client",
          year,
          "financialAssetsAvailableFY_Client",
          record,
          "c02_06_ratio_financial_assets_available_in_next_fy_to_fund_annual_expenditures"
        );

        // Days Financial Assets On Hand
        this.dataStore.insertData(
          "cash",
          "client",
          year,
          "daysFinancialAssetsOnHand_Client",
          record,
          "c02_07_ratio_days_financial_assets_on_hand_to_fund_expenditures"
        );

        // Current Ratio
        this.dataStore.insertData(
          "cash",
          "client",
          year,
          "currentRatio_Client",
          record,
          "c02_08_ratio_current_ratio"
        );

        // Liquidity Assets Available Cover
        this.dataStore.insertData(
          "cash",
          "client",
          year,
          "liquidityAssetsAvailableCover_Client",
          record,
          "c02_05a_ratio_liquidity___assets_available_to_cover_liab_and_restricted_na"
        );

        // Total Coverage Ratio
        this.dataStore.insertData(
          "cash",
          "client",
          year,
          "totalCoverageRatio_Client",
          record,
          "c02_09_ratio_total_coverage_ratio"
        );

        // Assets Without PPE To Liabilities Without Debt
        this.dataStore.insertData(
          "cash",
          "client",
          year,
          "assetsWithoutPpeToLiabilitiesWithoutDebt_Client",
          record,
          "c02_09a_ratio_coverage_ratio_wo_ppe_and_debt"
        );

        // Cash Flow Trends
        this.dataStore.insertData(
          "cash",
          "client",
          year,
          "cashFlowsTrendFinancing_Client",
          record,
          "_03_01cashflow___03_financing"
        );
        this.dataStore.insertData(
          "cash",
          "client",
          year,
          "cashFlowsTrendInvesting_Client",
          record,
          "_03_01cashflow___02_investing"
        );
        this.dataStore.insertData(
          "cash",
          "client",
          year,
          "cashFlowsTrendOperating_Client",
          record,
          "_03_01cashflow___01_operating"
        );
        this.dataStore.insertData(
          "cash",
          "client",
          year,
          "cashFlowsTrendTotal_Client",
          record,
          "_03_01cashflow___total"
        );
      });
    });
  }

  // ASSET DATA PROCESSING
  processAssetData(years, recordsPeer, recordsClient) {
    years.forEach((year) => {
      const filteredPeerRecords = this.filterRecordsByYear(recordsPeer, year);
      const filteredClientRecords = this.filterRecordsByYear(
        recordsClient,
        year
      );

      // Process peer records for asset metrics
      filteredPeerRecords.forEach((record) => {
        // Percent With DR
        this.dataStore.insertData(
          "asset",
          "peer",
          year,
          "percentWithDR_Peer",
          record,
          "c03_01_ratio_percent_with_donor_restrictions",
          "c03_01_yes_no_percent_with_donor_restrictions"
        );
        this.dataStore.insertData(
          "asset",
          "peer",
          year,
          "netAssetsWithDRByPurposeOrTime",
          record,
          "_01__03na___02_net_assets_with_donor_restrictions_by_purpose_or_time",
          "c03_01_yes_no_percent_with_donor_restrictions",
          "percentWithDR"
        );
        this.dataStore.insertData(
          "asset",
          "peer",
          year,
          "netAssetsWithDRInPerpetuity",
          record,
          "_01__03na___03_net_assets_with_donor_restrictions_in_perpetuity",
          "c03_01_yes_no_percent_with_donor_restrictions",
          "percentWithDR"
        );
        this.dataStore.insertData(
          "asset",
          "peer",
          year,
          "totalNetAssets",
          record,
          "_01__03na___04_total_net_assets",
          "c03_01_yes_no_percent_with_donor_restrictions",
          "percentWithDR"
        );

        // Percent Without DR Excluding PPE
        this.dataStore.insertData(
          "asset",
          "peer",
          year,
          "percentWithoutDR_excludingPPE_Peer",
          record,
          "c03_02_ratio_percent_without_donor_restrictions_excluding_net_investment_in_ppe",
          "c03_02_yes_no_percent_without_donor_restrictions_excluding_net_investment_in_ppe"
        );
        this.dataStore.insertData(
          "asset",
          "peer",
          year,
          "netAssetsWithoutDR",
          record,
          "_01__03na___01_net_assets_without_donor_restrictions",
          "c03_02_yes_no_percent_without_donor_restrictions_excluding_net_investment_in_ppe",
          "percentWithoutDR_excludingPPE"
        );
        this.dataStore.insertData(
          "asset",
          "peer",
          year,
          "propertyPlantAndEquipment",
          record,
          "_01__01ass___09_property__plant_and_equipment",
          "c03_02_yes_no_percent_without_donor_restrictions_excluding_net_investment_in_ppe",
          "percentWithoutDR_excludingPPE"
        );
        this.dataStore.insertData(
          "asset",
          "peer",
          year,
          "notesPayable",
          record,
          "_01__02liab___02_notes_payable",
          "c03_02_yes_no_percent_without_donor_restrictions_excluding_net_investment_in_ppe",
          "percentWithoutDR_excludingPPE"
        );
        this.dataStore.insertData(
          "asset",
          "peer",
          year,
          "totalNetAssets",
          record,
          "_01__03na___04_total_net_assets",
          "c03_02_yes_no_percent_without_donor_restrictions_excluding_net_investment_in_ppe",
          "percentWithoutDR_excludingPPE"
        );

        // Percent Without DR
        this.dataStore.insertData(
          "asset",
          "peer",
          year,
          "percentWithoutDR_Peer",
          record,
          "c03_03_ratio_percent_without_donor_restrictions",
          "c03_03_yes_no_percent_without_donor_restrictions"
        );
        this.dataStore.insertData(
          "asset",
          "peer",
          year,
          "netAssetsWithoutDR",
          record,
          "_01__03na___01_net_assets_without_donor_restrictions",
          "c03_03_yes_no_percent_without_donor_restrictions",
          "percentWithoutDR"
        );
        this.dataStore.insertData(
          "asset",
          "peer",
          year,
          "totalNetAssets",
          record,
          "_01__03na___04_total_net_assets",
          "c03_03_yes_no_percent_without_donor_restrictions",
          "percentWithoutDR"
        );
      });

      // Process client records for asset metrics
      filteredClientRecords.forEach((record) => {
        // Percent With DR
        this.dataStore.insertData(
          "asset",
          "client",
          year,
          "percentWithDR_Client",
          record,
          "c03_01_ratio_percent_with_donor_restrictions"
        );

        // Percent Without DR Excluding PPE
        this.dataStore.insertData(
          "asset",
          "client",
          year,
          "percentWithoutDR_excludingPPE_Client",
          record,
          "c03_02_ratio_percent_without_donor_restrictions_excluding_net_investment_in_ppe"
        );

        // Percent Without DR
        this.dataStore.insertData(
          "asset",
          "client",
          year,
          "percentWithoutDR_Client",
          record,
          "c03_03_ratio_percent_without_donor_restrictions"
        );
      });
    });
  }

  // INCOME DATA PROCESSING
  processIncomeData(years, recordsPeer, recordsClient) {
    years.forEach((year) => {
      const filteredPeerRecords = this.filterRecordsByYear(recordsPeer, year);
      const filteredClientRecords = this.filterRecordsByYear(
        recordsClient,
        year
      );

      // Process peer records for income metrics
      filteredPeerRecords.forEach((record) => {
        // Net Income Ratio
        this.dataStore.insertData(
          "income",
          "peer",
          year,
          "netIncomeRatio_Peer",
          record,
          "c04_01_ratio_net_income_ratio",
          "c04_01_yes_no_net_income_ratio"
        );
        this.dataStore.insertData(
          "income",
          "peer",
          year,
          "changeInNetAssetsWithoutDR",
          record,
          "_02_04change___01_change_in_net_assets_without_donor_restriction",
          "c04_01_yes_no_net_income_ratio",
          "netIncomeRatio"
        );
        this.dataStore.insertData(
          "income",
          "peer",
          year,
          "changeInNetAssetsWithDR",
          record,
          "_02_04change___02_change_in_net_assets_with_donor_restriction",
          "c04_01_yes_no_net_income_ratio",
          "netIncomeRatio"
        );
        this.dataStore.insertData(
          "income",
          "peer",
          year,
          "totalSupportAndRevenueWithoutDR",
          record,
          "_02_01sr___08_total_support_and_revenue_without_donor_restrictions",
          "c04_01_yes_no_net_income_ratio",
          "netIncomeRatio"
        );
        this.dataStore.insertData(
          "income",
          "peer",
          year,
          "totalSupportAndRevenueWithDR",
          record,
          "_02_01sr___09_total_support_and_revenue_with_donor_restrictions",
          "c04_01_yes_no_net_income_ratio",
          "netIncomeRatio"
        );

        // Contributions Trend Based On Number Of Donors
        this.dataStore.insertData(
          "income",
          "peer",
          year,
          "contributionsTrend_basedOnNumberOfDonors_Peer",
          record,
          "c04_02_ratio_contributions_trend_based_on_donor_count",
          "c04_02_yes_no_contributions_trend_based_on_donor_count"
        );

        // Contributions Trend
        this.dataStore.insertData(
          "income",
          "peer",
          year,
          "contributionsTrend_Peer",
          record,
          "c04_03_ratio_contributions_trend",
          "c04_03_yes_no_contributions_trend"
        );

        // Contributions Percent Without DR
        this.dataStore.insertData(
          "income",
          "peer",
          year,
          "contributionsPercentWithoutDR_Peer",
          record,
          "c04_04_ratio_contributions_percent_without_donor_restrictions",
          "c04_04_yes_no_contributions_percent_without_donor_restrictions"
        );
        this.dataStore.insertData(
          "income",
          "peer",
          year,
          "contributionsWithoutDR",
          record,
          "_02_01sr___01_contributions_without_donor_restrictions",
          "c04_04_yes_no_contributions_percent_without_donor_restrictions",
          "contributionsPercentWithoutDR"
        );
        this.dataStore.insertData(
          "income",
          "peer",
          year,
          "contributionsWithDR",
          record,
          "_02_01sr___02_contributions_with_donor_restrictions",
          "c04_04_yes_no_contributions_percent_without_donor_restrictions",
          "contributionsPercentWithoutDR"
        );

        // Contributions Percent With DR
        this.dataStore.insertData(
          "income",
          "peer",
          year,
          "contributionsPercentWithDR_Peer",
          record,
          "c04_05_ratio_contributions_percent_with_donor_restrictions",
          "c04_05_yes_no_contributions_percent_with_donor_restrictions"
        );
        this.dataStore.insertData(
          "income",
          "peer",
          year,
          "contributionsWithoutDR",
          record,
          "_02_01sr___01_contributions_without_donor_restrictions",
          "c04_05_yes_no_contributions_percent_with_donor_restrictions",
          "contributionsPercentWithDR"
        );
        this.dataStore.insertData(
          "income",
          "peer",
          year,
          "contributionsWithDR",
          record,
          "_02_01sr___02_contributions_with_donor_restrictions",
          "c04_05_yes_no_contributions_percent_with_donor_restrictions",
          "contributionsPercentWithDR"
        );

        // Contributions Per Giving Unit
        this.dataStore.insertData(
          "income",
          "peer",
          year,
          "contributionsPerGivingUnit_Peer",
          record,
          "c04_06_ratio_contributions_per_giving_unit",
          "c04_06_yes_no_contributions_per_giving_unit"
        );
        this.dataStore.insertData(
          "income",
          "peer",
          year,
          "contributionsWithoutDR",
          record,
          "_02_01sr___01_contributions_without_donor_restrictions",
          "c04_06_yes_no_contributions_per_giving_unit",
          "contributionsPerGivingUnit"
        );
        this.dataStore.insertData(
          "income",
          "peer",
          year,
          "contributionsWithDR",
          record,
          "_02_01sr___02_contributions_with_donor_restrictions",
          "c04_06_yes_no_contributions_per_giving_unit",
          "contributionsPerGivingUnit"
        );
        this.dataStore.insertData(
          "income",
          "peer",
          year,
          "givingUnit",
          record,
          "_06_01nonfin___02_giving_unit",
          "c04_06_yes_no_contributions_per_giving_unit",
          "contributionsPerGivingUnit"
        );

        // Contributions Per Missionary Unit
        this.dataStore.insertData(
          "income",
          "peer",
          year,
          "contributionsPerMissionaryUnit_Peer",
          record,
          "c04_07_ratio_contributions_per_missionary_unit",
          "c04_07_yes_no_contributions_per_missionary_unit"
        );
        this.dataStore.insertData(
          "income",
          "peer",
          year,
          "contributionsWithoutDR",
          record,
          "_02_01sr___01_contributions_without_donor_restrictions",
          "c04_07_yes_no_contributions_per_missionary_unit",
          "contributionsPerMissionaryUnit"
        );
        this.dataStore.insertData(
          "income",
          "peer",
          year,
          "contributionsWithDR",
          record,
          "_02_01sr___02_contributions_with_donor_restrictions",
          "c04_07_yes_no_contributions_per_missionary_unit",
          "contributionsPerMissionaryUnit"
        );
        this.dataStore.insertData(
          "income",
          "peer",
          year,
          "missionaryUnit",
          record,
          "_06_01nonfin___01_missionary_unit",
          "c04_07_yes_no_contributions_per_missionary_unit",
          "contributionsPerMissionaryUnit"
        );

        // Contributions Per Full Time Equivalent
        this.dataStore.insertData(
          "income",
          "peer",
          year,
          "contributionsPerFullTimeEquivalent_Peer",
          record,
          "c04_08_ratio_contributions_per_full_time_equivalent",
          "c04_08_yes_no_contributions_per_full_time_equivalent"
        );
        this.dataStore.insertData(
          "income",
          "peer",
          year,
          "contributionsWithoutDR",
          record,
          "_02_01sr___01_contributions_without_donor_restrictions",
          "c04_08_yes_no_contributions_per_full_time_equivalent",
          "contributionsPerFullTimeEquivalent"
        );
        this.dataStore.insertData(
          "income",
          "peer",
          year,
          "contributionsWithDR",
          record,
          "_02_01sr___02_contributions_with_donor_restrictions",
          "c04_08_yes_no_contributions_per_full_time_equivalent",
          "contributionsPerFullTimeEquivalent"
        );
        this.dataStore.insertData(
          "income",
          "peer",
          year,
          "numberOfEmployeesFTE",
          record,
          "_06_01nonfin___03_number_of_employees_fte",
          "c04_08_yes_no_contributions_per_full_time_equivalent",
          "contributionsPerFullTimeEquivalent"
        );

        // Fundraising As Percent Of Contributions
        this.dataStore.insertData(
          "income",
          "peer",
          year,
          "fundraisingAsPercentOfContributions_Peer",
          record,
          "c04_09_ratio_fundraising_as_percent_of_contributions",
          "c04_09_yes_no_fundraising_as_percent_of_contributions"
        );
        this.dataStore.insertData(
          "income",
          "peer",
          year,
          "contributionsWithoutDR",
          record,
          "_02_01sr___01_contributions_without_donor_restrictions",
          "c04_09_yes_no_fundraising_as_percent_of_contributions",
          "fundraisingAsPercentOfContributions"
        );
        this.dataStore.insertData(
          "income",
          "peer",
          year,
          "contributionsWithDR",
          record,
          "_02_01sr___02_contributions_with_donor_restrictions",
          "c04_09_yes_no_fundraising_as_percent_of_contributions",
          "fundraisingAsPercentOfContributions"
        );
        this.dataStore.insertData(
          "income",
          "peer",
          year,
          "fundraisingExpenses",
          record,
          "_02_03exp___03_fundraising_expenses",
          "c04_09_yes_no_fundraising_as_percent_of_contributions",
          "fundraisingAsPercentOfContributions"
        );

        // Annualized Investment Return
        this.dataStore.insertData(
          "income",
          "peer",
          year,
          "annualizedInvestmentReturn_Peer",
          record,
          "c04_10_ratio_annualized_investment_return",
          "c04_10_yes_no_annualized_investment_return"
        );
        this.dataStore.insertData(
          "income",
          "peer",
          year,
          "investmentIncome",
          record,
          "_02_01sr___03_investment_income",
          "c04_10_yes_no_annualized_investment_return",
          "annualizedInvestmentReturn"
        );
        this.dataStore.insertData(
          "income",
          "peer",
          year,
          "investments",
          record,
          "_01__01ass___03_investments",
          "c04_10_yes_no_annualized_investment_return",
          "annualizedInvestmentReturn"
        );

        // Total Contributions
        this.dataStore.insertData(
          "income",
          "peer",
          year,
          "totalContributions_Peer",
          record,
          "_02_01sr___00_contributions_with_and_without_sum",
          "Yes"
        );

        // Contributions without DR
        this.dataStore.insertData(
          "income",
          "peer",
          year,
          "contributionsWithoutDR_Peer",
          record,
          "_02_01sr___01_contributions_without_donor_restrictions",
          "Yes"
        );
      });

      // Process client records for income metrics
      filteredClientRecords.forEach((record) => {
        // Net Income Ratio
        this.dataStore.insertData(
          "income",
          "client",
          year,
          "netIncomeRatio_Client",
          record,
          "c04_01_ratio_net_income_ratio"
        );

        // Contributions Trend Based On Number Of Donors
        this.dataStore.insertData(
          "income",
          "client",
          year,
          "contributionsTrend_basedOnNumberOfDonors_Client",
          record,
          "c04_02_ratio_contributions_trend_based_on_donor_count"
        );

        // Contributions Trend
        this.dataStore.insertData(
          "income",
          "client",
          year,
          "contributionsTrend_Client",
          record,
          "c04_03_ratio_contributions_trend"
        );

        // Contributions Percent Without DR
        this.dataStore.insertData(
          "income",
          "client",
          year,
          "contributionsPercentWithoutDR_Client",
          record,
          "c04_04_ratio_contributions_percent_without_donor_restrictions"
        );

        // Contributions Percent With DR
        this.dataStore.insertData(
          "income",
          "client",
          year,
          "contributionsPercentWithDR_Client",
          record,
          "c04_05_ratio_contributions_percent_with_donor_restrictions"
        );

        // Contributions Per Giving Unit
        this.dataStore.insertData(
          "income",
          "client",
          year,
          "contributionsPerGivingUnit_Client",
          record,
          "c04_06_ratio_contributions_per_giving_unit"
        );

        // Contributions Per Missionary Unit
        this.dataStore.insertData(
          "income",
          "client",
          year,
          "contributionsPerMissionaryUnit_Client",
          record,
          "c04_07_ratio_contributions_per_missionary_unit"
        );

        // Contributions Per Full Time Equivalent
        this.dataStore.insertData(
          "income",
          "client",
          year,
          "contributionsPerFullTimeEquivalent_Client",
          record,
          "c04_08_ratio_contributions_per_full_time_equivalent"
        );

        // Fundraising As Percent Of Contributions
        this.dataStore.insertData(
          "income",
          "client",
          year,
          "fundraisingAsPercentOfContributions_Client",
          record,
          "c04_09_ratio_fundraising_as_percent_of_contributions"
        );

        // Annualized Investment Return
        this.dataStore.insertData(
          "income",
          "client",
          year,
          "annualizedInvestmentReturn_Client",
          record,
          "c04_10_ratio_annualized_investment_return"
        );
        2;

        // Total Contributions
        this.dataStore.insertData(
          "income",
          "client",
          year,
          "totalContributions_Client",
          record,
          "_02_01sr___00_contributions_with_and_without_sum"
        );

        // Contributions Without DR
        this.dataStore.insertData(
          "income",
          "client",
          year,
          "contributionsWithoutDR_Client",
          record,
          "_02_01sr___01_contributions_without_donor_restrictions"
        );
      });
    });
  }

  // EXPENSE DATA PROCESSING
  processExpenseData(years, recordsPeer, recordsClient) {
    years.forEach((year) => {
      const filteredPeerRecords = this.filterRecordsByYear(recordsPeer, year);
      const filteredClientRecords = this.filterRecordsByYear(
        recordsClient,
        year
      );

      // Process peer records for expense metrics
      filteredPeerRecords.forEach((record) => {
        // Functional Expense Percent Program
        this.dataStore.insertData(
          "expense",
          "peer",
          year,
          "functionalExpensePercent_program_Peer",
          record,
          "c05_01_ratio_functional_expense_percentage___program",
          "c05_01_yes_no_functional_expense_percentage___program"
        );
        this.dataStore.insertData(
          "expense",
          "peer",
          year,
          "programExpenses",
          record,
          "_02_03exp___01_program_expenses",
          "c05_01_yes_no_functional_expense_percentage___program",
          "functionalExpensePercent_program"
        );
        this.dataStore.insertData(
          "expense",
          "peer",
          year,
          "totalExpenses",
          record,
          "_02_03exp___05_total_expenses",
          "c05_01_yes_no_functional_expense_percentage___program",
          "functionalExpensePercent_program"
        );

        // Functional Expense Percent Administrative
        this.dataStore.insertData(
          "expense",
          "peer",
          year,
          "functionalExpensePercent_administrative_Peer",
          record,
          "c05_02_ratio_functional_expense_percentage___administrative",
          "c05_02_yes_no_functional_expense_percentage___administrative"
        );
        this.dataStore.insertData(
          "expense",
          "peer",
          year,
          "administrativeExpenses",
          record,
          "_02_03exp___02_administrative_expenses",
          "c05_02_yes_no_functional_expense_percentage___administrative",
          "functionalExpensePercent_administrative"
        );
        this.dataStore.insertData(
          "expense",
          "peer",
          year,
          "totalExpenses",
          record,
          "_02_03exp___05_total_expenses",
          "c05_02_yes_no_functional_expense_percentage___administrative",
          "functionalExpensePercent_administrative"
        );

        // Functional Expense Percent Fundraising
        this.dataStore.insertData(
          "expense",
          "peer",
          year,
          "functionalExpensePercent_fundraising_Peer",
          record,
          "c05_03_ratio_functional_expense_percentage___fundraising",
          "c05_03_yes_no_functional_expense_percentage___fundraising"
        );
        this.dataStore.insertData(
          "expense",
          "peer",
          year,
          "fundraisingExpenses",
          record,
          "_02_03exp___03_fundraising_expenses",
          "c05_03_yes_no_functional_expense_percentage___fundraising",
          "functionalExpensePercent_fundraising"
        );
        this.dataStore.insertData(
          "expense",
          "peer",
          year,
          "totalExpenses",
          record,
          "_02_03exp___05_total_expenses",
          "c05_03_yes_no_functional_expense_percentage___fundraising",
          "functionalExpensePercent_fundraising"
        );

        // Functional Expense Percent Other
        this.dataStore.insertData(
          "expense",
          "peer",
          year,
          "functionalExpensePercent_other_Peer",
          record,
          "c05_04_ratio_functional_expense_percentage___other",
          "c05_04_yes_no_functional_expense_percentage___other"
        );
        this.dataStore.insertData(
          "expense",
          "peer",
          year,
          "otherExpenses",
          record,
          "_02_03exp___04_other_expenses",
          "c05_04_yes_no_functional_expense_percentage___other",
          "functionalExpensePercent_other"
        );
        this.dataStore.insertData(
          "expense",
          "peer",
          year,
          "totalExpenses",
          record,
          "_02_03exp___05_total_expenses",
          "c05_04_yes_no_functional_expense_percentage___other",
          "functionalExpensePercent_other"
        );

        // Cost Of Contributions
        this.dataStore.insertData(
          "expense",
          "peer",
          year,
          "costOfContributions_Peer",
          record,
          "c05_05_ratio_cost_of_contributions_raise_1_dollar",
          "c05_05_yes_no_cost_of_contributions_raise_1_dollar"
        );
        this.dataStore.insertData(
          "expense",
          "peer",
          year,
          "fundraisingExpenses",
          record,
          "_02_03exp___03_fundraising_expenses",
          "c05_05_yes_no_cost_of_contributions_raise_1_dollar",
          "costOfContributions"
        );
        this.dataStore.insertData(
          "expense",
          "peer",
          year,
          "contributionsWithoutDR",
          record,
          "_02_01sr___01_contributions_without_donor_restrictions",
          "c05_05_yes_no_cost_of_contributions_raise_1_dollar",
          "costOfContributions"
        );
        this.dataStore.insertData(
          "expense",
          "peer",
          year,
          "contributionsWithDR",
          record,
          "_02_01sr___02_contributions_with_donor_restrictions",
          "c05_05_yes_no_cost_of_contributions_raise_1_dollar",
          "costOfContributions"
        );

        // Expenses Per Giving Unit
        this.dataStore.insertData(
          "expense",
          "peer",
          year,
          "expensesPerGivingUnit_Peer",
          record,
          "c05_06_ratio_expenses_per_giving_unit",
          "c05_06_yes_no_expenses_per_giving_unit"
        );
        this.dataStore.insertData(
          "expense",
          "peer",
          year,
          "totalExpenses",
          record,
          "_02_03exp___05_total_expenses",
          "c05_06_yes_no_expenses_per_giving_unit",
          "expensesPerGivingUnit"
        );
        this.dataStore.insertData(
          "expense",
          "peer",
          year,
          "givingUnit",
          record,
          "_06_01nonfin___02_giving_unit",
          "c05_06_yes_no_expenses_per_giving_unit",
          "expensesPerGivingUnit"
        );

        // Expenses Per Missionary Unit
        this.dataStore.insertData(
          "expense",
          "peer",
          year,
          "expensesPerMissionaryUnit_Peer",
          record,
          "c05_07_ratio_expenses_per_missionary_unit",
          "c05_07_yes_no_expenses_per_missionary_unit"
        );
        this.dataStore.insertData(
          "expense",
          "peer",
          year,
          "totalExpenses",
          record,
          "_02_03exp___05_total_expenses",
          "c05_07_yes_no_expenses_per_missionary_unit",
          "expensesPerMissionaryUnit"
        );
        this.dataStore.insertData(
          "expense",
          "peer",
          year,
          "missionaryUnit",
          record,
          "_06_01nonfin___01_missionary_unit",
          "c05_07_yes_no_expenses_per_missionary_unit",
          "expensesPerMissionaryUnit"
        );

        // Expenses Per Full Time Equivalent
        this.dataStore.insertData(
          "expense",
          "peer",
          year,
          "expensesPerFullTimeEquivalent_Peer",
          record,
          "c05_08_ratio_expenses_per_full_time_equivalent",
          "c05_08_yes_no_expenses_per_full_time_equivalent"
        );
        this.dataStore.insertData(
          "expense",
          "peer",
          year,
          "totalExpenses",
          record,
          "_02_03exp___05_total_expenses",
          "c05_08_yes_no_expenses_per_full_time_equivalent",
          "expensesPerFullTimeEquivalent"
        );
        this.dataStore.insertData(
          "expense",
          "peer",
          year,
          "numberOfEmployeesFTE",
          record,
          "_06_01nonfin___03_number_of_employees_fte",
          "c05_08_yes_no_expenses_per_full_time_equivalent",
          "expensesPerFullTimeEquivalent"
        );

        // Salaries And Benefits As Percent Of Total Expenses
        this.dataStore.insertData(
          "expense",
          "peer",
          year,
          "salariesAndBenefitsAsPercentOfTotalExpenses_Peer",
          record,
          "c05_09_ratio_salaries_and_benefits_as_percent_of_total_expenses",
          "c05_09_yes_no_salaries_and_benefits_as_percent_of_total_expenses"
        );
        this.dataStore.insertData(
          "expense",
          "peer",
          year,
          "salariesAndBenefits",
          record,
          "_04_01fexp___03_salaries___benefits",
          "c05_09_yes_no_salaries_and_benefits_as_percent_of_total_expenses",
          "salariesAndBenefitsAsPercentOfTotalExpenses"
        );
        this.dataStore.insertData(
          "expense",
          "peer",
          year,
          "totalExpenses",
          record,
          "_02_03exp___05_total_expenses",
          "c05_09_yes_no_salaries_and_benefits_as_percent_of_total_expenses",
          "salariesAndBenefitsAsPercentOfTotalExpenses"
        );

        // Salaries And Benefits Per FTE
        this.dataStore.insertData(
          "expense",
          "peer",
          year,
          "salariesAndBenefitsPerFTE_Peer",
          record,
          "c05_10_ratio_salaries___benefits_per_fte",
          "c05_10_yes_no_salaries___benefits_per_fte"
        );
        this.dataStore.insertData(
          "expense",
          "peer",
          year,
          "salariesAndBenefits",
          record,
          "_04_01fexp___03_salaries___benefits",
          "c05_10_yes_no_salaries___benefits_per_fte",
          "salariesAndBenefitsPerFTE"
        );
        this.dataStore.insertData(
          "expense",
          "peer",
          year,
          "numberOfEmployeesFTE",
          record,
          "_06_01nonfin___03_number_of_employees_fte",
          "c05_10_yes_no_salaries___benefits_per_fte",
          "salariesAndBenefitsPerFTE"
        );
      });

      // Process client records for expense metrics
      filteredClientRecords.forEach((record) => {
        // Cost Of Contributions Detail View
        this.dataStore.insertData(
          "expense",
          "client",
          year,
          "costOfContributionsDetailView_Client",
          record,
          "_02_01sr___00_contributions_with_and_without_sum"
        );

        // Functional Expense Percent Program
        this.dataStore.insertData(
          "expense",
          "client",
          year,
          "functionalExpensePercent_program_Client",
          record,
          "c05_01_ratio_functional_expense_percentage___program"
        );

        // Functional Expense Percent Administrative
        this.dataStore.insertData(
          "expense",
          "client",
          year,
          "functionalExpensePercent_administrative_Client",
          record,
          "c05_02_ratio_functional_expense_percentage___administrative"
        );

        // Functional Expense Percent Fundraising
        this.dataStore.insertData(
          "expense",
          "client",
          year,
          "functionalExpensePercent_fundraising_Client",
          record,
          "c05_03_ratio_functional_expense_percentage___fundraising"
        );

        // Functional Expense Percent Other
        this.dataStore.insertData(
          "expense",
          "client",
          year,
          "functionalExpensePercent_other_Client",
          record,
          "c05_04_ratio_functional_expense_percentage___other"
        );

        // Fundraising Expense
        this.dataStore.insertData(
          "expense",
          "client",
          year,
          "fundraisingExpense_Client",
          record,
          "_02_03exp___03_fundraising_expenses"
        );

        // Contributions With And Without Sum
        this.dataStore.insertData(
          "expense",
          "client",
          year,
          "contributionsWithAndWithoutSum_Client",
          record,
          "_02_01sr___00_contributions_with_and_without_sum"
        );

        // Cost Of Contributions
        this.dataStore.insertData(
          "expense",
          "client",
          year,
          "costOfContributions_Client",
          record,
          "c05_05_ratio_cost_of_contributions_raise_1_dollar"
        );

        // Expenses Per Giving Unit
        this.dataStore.insertData(
          "expense",
          "client",
          year,
          "expensesPerGivingUnit_Client",
          record,
          "c05_06_ratio_expenses_per_giving_unit"
        );

        // Expenses Per Missionary Unit
        this.dataStore.insertData(
          "expense",
          "client",
          year,
          "expensesPerMissionaryUnit_Client",
          record,
          "c05_07_ratio_expenses_per_missionary_unit"
        );

        // Expenses Per Full Time Equivalent
        this.dataStore.insertData(
          "expense",
          "client",
          year,
          "expensesPerFullTimeEquivalent_Client",
          record,
          "c05_08_ratio_expenses_per_full_time_equivalent"
        );

        // Salaries And Benefits As Percent Of Total Expenses
        this.dataStore.insertData(
          "expense",
          "client",
          year,
          "salariesAndBenefitsAsPercentOfTotalExpenses_Client",
          record,
          "c05_09_ratio_salaries_and_benefits_as_percent_of_total_expenses"
        );

        // Salaries And Benefits Per FTE
        this.dataStore.insertData(
          "expense",
          "client",
          year,
          "salariesAndBenefitsPerFTE_Client",
          record,
          "c05_10_ratio_salaries___benefits_per_fte"
        );
      });
    });
  }

  // MISC DATA PROCESSING
  processMiscData(years, recordsPeer, recordsClient) {
    years.forEach((year) => {
      const filteredPeerRecords = this.filterRecordsByYear(recordsPeer, year);
      const filteredClientRecords = this.filterRecordsByYear(
        recordsClient,
        year
      );

      // Process peer records for misc metrics
      filteredPeerRecords.forEach((record) => {
        // Percentage Assessment On Restricted Gifts
        this.dataStore.insertData(
          "misc",
          "peer",
          year,
          "percentageAssessmentOnRestrictedGifts_Peer",
          record,
          "c06_01_ratio_percentage_assessment_on_restricted_gifts",
          "c06_01_yes_no_percentage_assessment_on_restricted_gifts"
        );
        this.dataStore.insertData(
          "misc",
          "peer",
          year,
          "totalAdministrativeAssessments",
          record,
          "_02_02reclass___01_total_administrative_assessments",
          "c06_01_yes_no_percentage_assessment_on_restricted_gifts",
          "percentageAssessmentOnRestrictedGifts"
        );
        this.dataStore.insertData(
          "misc",
          "peer",
          year,
          "contributionsWithDR",
          record,
          "_02_01sr___02_contributions_with_donor_restrictions",
          "c06_01_yes_no_percentage_assessment_on_restricted_gifts",
          "percentageAssessmentOnRestrictedGifts"
        );
      });

      // Process client records for misc metrics
      filteredClientRecords.forEach((record) => {
        // Percentage Assessment On Restricted Gifts
        this.dataStore.insertData(
          "misc",
          "client",
          year,
          "percentageAssessmentOnRestrictedGifts_Client",
          record,
          "c06_01_ratio_percentage_assessment_on_restricted_gifts"
        );
      });
    });
  }

  // Helper method to filter records by fiscal year
  filterRecordsByYear(records, year) {
    // Handle null or undefined records
    if (!records) {
      // console.warn("Records is null or undefined");
      return [];
    }

    // Convert to array if it's not already one
    const recordsArray = Array.isArray(records) ? records : Array.from(records);

    // First pass: Analyze year distribution in the input records
    const yearDistribution = {};
    const clientYearMap = {}; // Track which clients appear in which years
    
    recordsArray.forEach((record) => {
      try {
        let fiscalYear, clientName;
        
        if (record && typeof record.querySelector === "function") {
          fiscalYear = record.querySelector("fiscal_ye_date_formatted_year_text")?.textContent?.trim();
          clientName = record.querySelector("pe___client_informal_name")?.textContent || "Unknown";
        } else if (record && record.fiscal_ye_date_formatted_year_text) {
          fiscalYear = record.fiscal_ye_date_formatted_year_text?.trim();
          clientName = record.pe___client_informal_name || "Unknown";
        }
        
        if (fiscalYear) {
          yearDistribution[fiscalYear] = (yearDistribution[fiscalYear] || 0) + 1;
          
          if (!clientYearMap[clientName]) {
            clientYearMap[clientName] = new Set();
          }
          clientYearMap[clientName].add(fiscalYear);
        }
      } catch (error) {
        // Skip errors in analysis phase
      }
    });
    
    // Log year distribution summary
    // console.log(`\n📊 filterRecordsByYear - Year Distribution Analysis (filtering for year ${year}):`);
    // console.log(`   Total records in input: ${recordsArray.length}`);
    Object.keys(yearDistribution).sort().forEach((yr) => {
      // console.log(`   Year ${yr}: ${yearDistribution[yr]} records`);
    });
    
    // Log clients that appear in multiple years (potential issue indicator)
    const multiYearClients = Object.keys(clientYearMap).filter(
      (client) => clientYearMap[client].size > 1
    );
    if (multiYearClients.length > 0) {
      // console.log(`\n   ⚠️ Clients appearing in multiple years:`);
      // multiYearClients.forEach((client) => {
      //   const years = Array.from(clientYearMap[client]).sort().join(", ");
      //   console.log(`      "${client}": years ${years}`);
      // });
    }

    const filtered = recordsArray.filter((record) => {
      try {
        let fiscalYear, clientName;
        
        // Check if record is a DOM element
        if (record && typeof record.querySelector === "function") {
          fiscalYear = record.querySelector(
            "fiscal_ye_date_formatted_year_text"
          )?.textContent;
          clientName = record.querySelector("pe___client_informal_name")?.textContent || "Unknown";
          // Use exact match instead of includes to avoid partial matches
          const matches = fiscalYear && fiscalYear.trim() === year.toString();
          
          return matches;
        }
        // Check if record is an object with direct properties
        else if (record && record.fiscal_ye_date_formatted_year_text) {
          fiscalYear = record.fiscal_ye_date_formatted_year_text;
          clientName = record.pe___client_informal_name || "Unknown";
          // Use exact match instead of includes to avoid partial matches
          const matches = fiscalYear && fiscalYear.trim() === year.toString();
          
          return matches;
        }
        // If neither format works, log and skip this record
        else {
          // console.warn("Unrecognized record format:", record);
          return false;
        }
      } catch (error) {
        // console.error("Error filtering record by year:", error, record);
        return false;
      }
    });
    
    // console.log(`   ✅ Filtered result: ${filtered.length} records for year ${year}\n`);
    return filtered;
  }
}

// API Service class for handling API calls
class ApiService {
  constructor() {
    this.recordClientHTMLArray = [];
    this.recordPeerHTMLArray = [];
  }

  // Retrieve records for peer data based on selected years with client batching
  async getRecordsForPeer(years, dataStr = "<qdbapi>") {
    if (years.length === 0) {
      // Base case: return the final string when the array is empty
      try {
        // If no data was collected, return empty array
        if (dataStr === "<qdbapi>") {
          // console.warn("No records collected, returning empty array");
          return [];
        }

        const parser = new DOMParser();
        const xmlDoc = parser.parseFromString(
          dataStr + "</qdbapi>",
          "text/xml"
        );
        const records = xmlDoc.querySelectorAll("record");
        // console.log(`Parsed ${records.length} peer records from collected data`);
        return records;
      } catch (error) {
        // console.error("Error parsing XML in getRecordsForPeer:", error);
        return [];
      }
    }

    const currentYear = years[0];
    // console.log(`Fetching peer data for year: ${currentYear}`);

    try {
      // Debug: Log current selected clients
      // console.log(`Selected clients count: ${window.selectedClients_Array?.size || 0}`);
      // console.log(`Selected clients:`, Array.from(window.selectedClients_Array || []));
      
      // Use batched approach for large client lists
      const selectedClients = Array.from(window.selectedClients_Array || []);
      const batchedRecords = await this.fetchPeerDataInBatches(currentYear, selectedClients);
      
      // console.log(`Received ${batchedRecords.length} peer records for year ${currentYear} with ${selectedClients.length} selected clients`);

      // Collect records for later use
      if (batchedRecords.length > 0) {
        for (const record of batchedRecords) {
          const newRecord = document.createElement("record");

          // Append each child element to the new record
          Array.from(record.children).forEach((child) => {
            newRecord.appendChild(child.cloneNode(true));
          });

          this.recordPeerHTMLArray.push(newRecord.outerHTML);
          dataStr += newRecord.outerHTML;
        }
      } else {
        // console.warn(`No records found for year ${currentYear}`);
      }

      // Recursive call with updated years and dataStr
      return await this.getRecordsForPeer(years.slice(1), dataStr);
    } catch (error) {
      // console.error("Error fetching peer data for year", currentYear, error);

      // Log error details
      if (error.status) {
        // console.error(
        //   `Status: ${error.status}, StatusText: ${error.statusText}`
        // );
      }

      // Continue with next year even if this one failed
      // console.log(`Continuing to next year after error...`);
      return await this.getRecordsForPeer(years.slice(1), dataStr);
    }
  }

  // Fetch peer data in batches to avoid URL length limits
  async fetchPeerDataInBatches(year, selectedClients) {
    const BATCH_SIZE = 25; // Conservative batch size to stay under URL limits
    const allRecords = [];
    
    if (selectedClients.length === 0) {
      return allRecords;
    }

    // Calculate number of batches needed
    const totalBatches = Math.ceil(selectedClients.length / BATCH_SIZE);
    // console.log(`Processing ${selectedClients.length} clients in ${totalBatches} batches of ${BATCH_SIZE}`);

    // Process clients in batches
    for (let i = 0; i < totalBatches; i++) {
      const startIndex = i * BATCH_SIZE;
      const endIndex = Math.min(startIndex + BATCH_SIZE, selectedClients.length);
      const batchClients = selectedClients.slice(startIndex, endIndex);
      
      // console.log(`Processing batch ${i + 1}/${totalBatches}: clients ${startIndex + 1}-${endIndex}`);

      try {
        // Build query for this batch
        const clientConditions = batchClients
          .map((client) => `{59.EX.'${this._escapeClientName(client)}'}`)
          .join(" OR ");
        
        const batchClientQuery = `(${clientConditions})`;
        const queryCondition = `{301.EX.${year}} AND ${batchClientQuery}`;

        const apiCallPeerData = {
          act: "API_DoQuery",
          query: queryCondition,
          clist: "301.59.60.62.63.64.66.261.302.262.303.211.227.231.263.304.197.264.305.198.199.265.306.209.208.220.266.307.195.196.267.308.251.268.309.269.310.219.205.228.270.311.274.312.198.199.209.275.313.197.208.220.209.276.314.277.315.240.241.206.207.280.316.200.201.281.317.282.318.239.283.319.238.284.320.225.285.321.204.287.322.202.227.288.323.203.289.324.204.290.325.242.291.326.204.200.201.292.327.227.239.293.328.238.294.329.225.295.330.215.225.296.331.297.332.250.201.222.231.344.334.306.347.343.346.244.205.341.342.344.345.348.351.352.256.353.354.7",
        };

        // Make the API call for this batch
        const xml = await $.get(peerData, apiCallPeerData);
        const batchRecords = $("record", xml).toArray();
        
        // console.log(`Batch ${i + 1} returned ${batchRecords.length} records`);
        
        // Debug: Log each record's client name and year (fid 301)
        batchRecords.forEach((record) => {
          const clientName = record.querySelector("pe___client_informal_name")?.textContent || "Unknown";
          const yearField = record.querySelector("fiscal_ye_date_formatted_year_text")?.textContent || "Unknown";
          // console.log(`  📊 Peer Record - Client: "${clientName}", Year (fid 301): "${yearField}" (Query year: ${year})`);
        });
        
        allRecords.push(...batchRecords);

        // Small delay between batches to be respectful to the server
        if (i < totalBatches - 1) {
          await new Promise(resolve => setTimeout(resolve, 100));
        }

      } catch (error) {
        // console.error(`Error fetching batch ${i + 1}:`, error);
        // Continue with next batch even if this one failed
        continue;
      }
    }

    // Summary: Verify that all records match the requested year
    const yearCheck = {};
    allRecords.forEach((record) => {
      const recordYear = record.querySelector("fiscal_ye_date_formatted_year_text")?.textContent?.trim();
      const clientName = record.querySelector("pe___client_informal_name")?.textContent || "Unknown";
      
      if (!yearCheck[recordYear]) {
        yearCheck[recordYear] = [];
      }
      yearCheck[recordYear].push(clientName);
    });
    
    // console.log(`\n📈 fetchPeerDataInBatches Summary for year ${year}:`);
    // console.log(`   Total records collected: ${allRecords.length}`);
    Object.keys(yearCheck).sort().forEach((yr) => {
      const uniqueClients = new Set(yearCheck[yr]);
      // console.log(`   Records with year "${yr}": ${yearCheck[yr].length} (${yr === year.toString() ? '✅' : '❌ WRONG YEAR'}) - ${uniqueClients.size} unique clients`);
      if (yr !== year.toString()) {
        // console.log(`      ⚠️ WARNING: Found ${yearCheck[yr].length} records with year "${yr}" when querying for year "${year}"!`);
        // console.log(`      Clients: ${Array.from(uniqueClients).slice(0, 10).join(", ")}${uniqueClients.size > 10 ? '...' : ''}`);
      }
    });
    // console.log(``);
    
    return allRecords;
  }

  // Retrieve records for client data based on selected years
  async getRecordsForClient(years, dataStr = "<qdbapi>") {
    if (years.length === 0) {
      // Base case: return the final XML when the array is empty
      try {
        // If no data was collected, return empty array
        if (dataStr === "<qdbapi>") {
          // console.warn("No client records collected, returning empty array");
          return [];
        }

        // DEBUG: Print the complete XML dataStr for client data
        console.log("📄 CLIENT DATA XML (dataStr):", dataStr + "</qdbapi>");

        const parser = new DOMParser();
        const xmlDoc = parser.parseFromString(
          dataStr + "</qdbapi>",
          "text/xml"
        );

        const records = xmlDoc.querySelectorAll("record");
        // console.log(`Parsed ${records.length} client records from collected data`);
        return records;
      } catch (error) {
        // console.error("Error parsing client XML:", error);
        return [];
      }
    }

    const currentYear = years[0];
    // console.log(`Fetching client data for year: ${currentYear}`);

    try {
      const apiCallClientData = {
        act: "API_DoQuery",
        query: `{192.EX.${currentYear}} AND {29.EX.${ClientRid}}`,
        clist:
          "29.192.157.158.159.160.141.142.143.144.145.146.147.148.149.185.186.187.212.189.188.150.161.162.163.164.165.166.167.168.169.170.171.172.42.173.174.175.176.177.178.179.180.181.182.183.31.213.42.217.25.193.221.218.15.21.223.222",
      };

      // Use await to make the async operation more explicit
      const xml = await $.get(clientData, apiCallClientData);
      const recordsForClient = $("record", xml).toArray();
      // console.log(`Received ${recordsForClient.length} client records for year ${currentYear}`);

      // Process the records
      for (const record of recordsForClient) {
        const newRecord = document.createElement("record");

        // Append each child element to the new record
        Array.from(record.children).forEach((child) => {
          newRecord.appendChild(child.cloneNode(true));
        });

        this.recordClientHTMLArray.push(newRecord.outerHTML);
        dataStr += newRecord.outerHTML;
      }

      // Recursive call with updated years and dataStr
      return await this.getRecordsForClient(years.slice(1), dataStr);
    } catch (error) {
      // console.error("Error fetching client data for year", currentYear, error);

      // Log error details
      if (error.status) {
        // console.error(
        //   `Status: ${error.status}, StatusText: ${error.statusText}`
        // );
      }

      // Continue with next year even if this one failed
      // console.log(`Continuing to next year for client data after error...`);
      return await this.getRecordsForClient(years.slice(1), dataStr);
    }
  }

  // Get records for unique client peer name with additional data
  async getRecordsForUniqueClientPeerNames() {
    const apiCallPeerData = {
      act: "API_DoQuery",
      clist: "301.59.238.239.359.358.366.195", // Added mission unit, giving unit, area query, type query
    };

    try {
      const xml = await $.get(peerData, apiCallPeerData);
      const recordsForPeerUniqueClientPeerNames = $("record", xml).toArray();
      const uniquePeerClientNames = new Set();

      // Create a global client data storage if it doesn't exist
      if (!window.clientDataStore) {
        window.clientDataStore = {};
      }

      // Create a string to hold the XML data
      let xmlString = "<qdbapi>";

      recordsForPeerUniqueClientPeerNames.forEach((record) => {
        const clientInformalName = record.querySelector(
          "pe___client_informal_name"
        )?.textContent;

        if (clientInformalName) {
          uniquePeerClientNames.add(clientInformalName);

          // Get fiscal year for comparison
          const year = record.querySelector(
            "fiscal_ye_date_formatted_year_text"
          )?.textContent;
          const currentYear = parseInt(year) || 0;

          // Store or update if this is a newer year (or first record)
          // This ensures we always use the most recent year's data for filtering
          if (!window.clientDataStore[clientInformalName] || 
              (window.clientDataStore[clientInformalName].year && 
               currentYear > parseInt(window.clientDataStore[clientInformalName].year))) {
            
            // Get mission unit value
            const missionUnitVal =
              record.querySelector("_06_01nonfin___01_missionary_unit")
                ?.textContent || "0";

            // Get giving unit value
            const givingUnitVal =
              record.querySelector("_06_01nonfin___02_giving_unit")
                ?.textContent || "0";

            // Get assets value
            const assetsVal =
              record.querySelector("_01__01ass___10_total_assets")
                ?.textContent || "0";

            // Get revenue value
            const revenueVal =
              record.querySelector("query_slider_total_revenue")?.textContent ||
              "0";

            // Get area query - parse from string to array
            const areaQueryText =
              record.querySelector("client___international_areasservedquery")
                ?.textContent || "";
            const areaQuery = areaQueryText
              ? areaQueryText.split(";").filter(Boolean)
              : [];

            // Get type query - parse from string to array
            const typeQueryText =
              record.querySelector("client___international_subcategoryquery")
                ?.textContent || "";
            const typeQuery = typeQueryText
              ? typeQueryText.split(";").filter(Boolean)
              : [];

            // Store all client data with most recent year
            window.clientDataStore[clientInformalName] = {
              name: clientInformalName,
              year: year,
              missionUnit: parseFloat(missionUnitVal) || 0,
              givingUnit: parseFloat(givingUnitVal) || 0,
              assets: parseFloat(assetsVal) || 0,
              revenue: parseFloat(revenueVal) || 0,
              areaQuery: areaQuery,
              typeQuery: typeQuery,
            };
          }

          // Add record's outerHTML to the XML string
          xmlString += record.outerHTML;
        }
      });

      // Close the XML string
      xmlString += "</qdbapi>";

      // Print the XML string to console
      // console.log("Client Data XML:", xmlString);

      const sortedUniquePeerClientNames = Array.from(
        uniquePeerClientNames
      ).sort();

      // Console log the list of unique clients being pulled
      // console.log("📋 Unique Peer Clients Found:", sortedUniquePeerClientNames.length);
      // console.log("📝 Client List:", sortedUniquePeerClientNames);

      // Add to global selected clients array
      if (typeof selectedClients_Array !== "undefined") {
        sortedUniquePeerClientNames.forEach((item) =>
          selectedClients_Array.add(item)
        );
      }

      // Check if the function exists before calling it
      if (typeof addUniqueClientsToOptionsSelectClientDropdown === "function") {
        addUniqueClientsToOptionsSelectClientDropdown(
          sortedUniquePeerClientNames
        );
      } else {
        // console.error(
        //   "addUniqueClientsToOptionsSelectClientDropdown function is not defined"
        // );

        // Provide a simple fallback for populating clients if needed
        this._populateClientsDropdownFallback(sortedUniquePeerClientNames);
      }

      // Initialize filter handlers after client data is loaded
      this._initializeFilterHandlers();

      window.sortedUniquePeerClientNames = sortedUniquePeerClientNames;

      return sortedUniquePeerClientNames;
    } catch (error) {
      // console.error("Error fetching unique client names:", error);
      return [];
    }
  }

  // Add a method to initialize filter handlers
  _initializeFilterHandlers() {
    // Set up event listeners for filter changes
    // These will be triggered when types, areas or sliders change
    document.addEventListener("filtersChanged", this._handleFiltersChanged);

    // Initialize sliders if they exist
    const givingMinSlider = document.getElementById("giving-min-slider");
    const givingMaxSlider = document.getElementById("giving-max-slider");
    const missionMinSlider = document.getElementById("mission-min-slider");
    const missionMaxSlider = document.getElementById("mission-max-slider");

    if (givingMinSlider) {
      givingMinSlider.addEventListener("input", () => {
        window.sliderValue = parseInt(givingMinSlider.value);
        this._triggerFiltersChanged();
      });
    }

    if (givingMaxSlider) {
      givingMaxSlider.addEventListener("input", () => {
        window.sliderValue2 = parseInt(givingMaxSlider.value);
        this._triggerFiltersChanged();
      });
    }

    if (missionMinSlider) {
      missionMinSlider.addEventListener("input", () => {
        window.missionValue = parseInt(missionMinSlider.value);
        this._triggerFiltersChanged();
      });
    }

    if (missionMaxSlider) {
      missionMaxSlider.addEventListener("input", () => {
        window.missionValue2 = parseInt(missionMaxSlider.value);
        this._triggerFiltersChanged();
      });
    }

    // Initial filter application
    this._triggerFiltersChanged();
  }

  // Method to handle filter changes
  _handleFiltersChanged() {
    if (!window.clientDataStore) {
      // console.warn("Client datahe store not available yet");
      return;
    }

    // console.log("Filter change detected. Updating client selection...");

    // Call the function that updates client checkboxes based on current filters
    if (typeof updateClientDropdownBasedOnFilters === "function") {
      updateClientDropdownBasedOnFilters();
    } else if (typeof headerUpdateClientDropdown === "function") {
      // Try the function from Header.js
      headerUpdateClientDropdown();
    } else {
      // console.error("No suitable update function found for client dropdown");
      this._updateClientSelection() 
    }
  }

  // Add a fallback method
  _updateClientSelection() {
    // Get current filter values
    const selectedTypes = Array.from(window.selectedTypes_Array || []);
    const selectedAreas = Array.from(window.selectedAreas_Array || []);
    const minGiving = window.sliderValue || 0;
    const maxGiving = window.sliderValue2 || 25000;
    const minMission = window.missionValue || 0;
    const maxMission = window.missionValue2 || 10000;
    const minAssets = window.assetsValue || 0;
    const maxAssets = window.assetsValue2 || 1000000000;
    const minRevenue = window.revenueValue || 0;
    const maxRevenue = window.revenueValue2 || 2000000000;

    // Update client checkboxes based on filters
    const clientCheckboxes = document.querySelectorAll(
      '#options-list-client input[type="checkbox"]'
    );

    // Process each client (skip the "select all" checkbox)
    for (let i = 1; i < clientCheckboxes.length; i++) {
      const checkbox = clientCheckboxes[i];
      const clientName = checkbox.value;
      const clientData = window.clientDataStore[clientName];

      if (clientData) {
        // Reject clients with negative values for any of the four slider metrics
        const hasNegativeValues = 
          clientData.givingUnit < 0 || 
          clientData.missionUnit < 0 || 
          clientData.assets < 0 || 
          clientData.revenue < 0;

        // Simple matching logic as fallback
        const matches =
          !hasNegativeValues &&
          (selectedAreas.length === 0 ||
            clientData.areaQuery.some((area) =>
              selectedAreas.includes(area)
            )) &&
          (selectedTypes.length === 0 ||
            clientData.typeQuery.some((type) =>
              selectedTypes.includes(type)
            )) &&
          clientData.givingUnit >= minGiving &&
          clientData.givingUnit <= maxGiving &&
          clientData.missionUnit >= minMission &&
          clientData.missionUnit <= maxMission &&
          clientData.assets >= minAssets &&
          clientData.assets <= maxAssets &&
          clientData.revenue >= minRevenue &&
          clientData.revenue <= maxRevenue

        checkbox.checked = matches;

        if (matches) {
          window.selectedClients_Array.add(clientName);
        } else {
          window.selectedClients_Array.delete(clientName);
        }
      }
    }
  }

  // Method to trigger filter changed event
  _triggerFiltersChanged() {
    const event = new CustomEvent("filtersChanged");
    document.dispatchEvent(event);
  }

  // Fallback method for populating clients dropdown
  _populateClientsDropdownFallback(clientArray) {
    const optionsListClient = document.getElementById("options-list-client");
    if (!optionsListClient) return;

    // Clear existing content
    optionsListClient.innerHTML = "";

    // Just add simple options without the complex Select All behavior
    clientArray.forEach((clientName) => {
      const listItem = document.createElement("li");
      listItem.textContent = clientName;
      listItem.className = "px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700";
      optionsListClient.appendChild(listItem);

      // Add to global Set if it exists
      if (typeof selectedClients_Array !== "undefined") {
        selectedClients_Array.add(clientName);
      }
    });
  }

  // Build a query condition for areas
  getAreaQuery(selectedAreasSet) {
    // Convert Set to Array for iteration
    const selectedAreas = Array.from(selectedAreasSet);

    const areaConditions = selectedAreas
      .map((area) => `{359.EX.${area}}`)
      .join(" OR ");

    return areaConditions ? `(${areaConditions})` : '({122.EX.""})';
  }

  // Build a query condition for clients (legacy method - now using batching for peer data)
  getClientQuery(selectedClientsSet) {
    // Convert Set to Array for iteration
    const selectedClients = Array.from(selectedClientsSet);

    // If empty, return default condition
    if (selectedClients.length === 0) {
      return '({59.EX.""})';
    }

    // console.log(
    //   `Building query for ${selectedClients.length} selected clients`
    // );

    // Build the client conditions
    const clientConditions = selectedClients
      .map((client) => `{59.EX.'${this._escapeClientName(client)}'}`)
      .join(" OR ");

    const fullQuery = `(${clientConditions})`;
    
    // Note: This method is now primarily used for non-peer queries
    // Peer data queries use batching to avoid URL length limits\
    
    return fullQuery;
  }

  // Add this helper method to the ApiService class
  _escapeClientName(clientName) {
    if (!clientName) return "";
    // Replace problematic characters in client names
    return clientName.replace(/'/g, "\\'");
  }

  // // Build a query condition for types
  // getTypeQuery(selectedTypes) {
  //   const typeConditions = [...selectedTypes]
  //     .map((type) => `{334.EX.${type}}`)
  //     .join(" OR ");
  //   return typeConditions ? `(${typeConditions})` : '({334.EX.""})'; // Default empty condition
  // }

  // Get the combined XML strings for peer and client records
  getPeerXmlString() {
    return `<qdbapi>${this.recordPeerHTMLArray.join("")}</qdbapi>`;
  }

  getClientXmlString() {
    return `<qdbapi>${this.recordClientHTMLArray.join("")}</qdbapi>`;
  }

  // Clear the record arrays
  clearRecords() {
    this.recordClientHTMLArray = [];
    this.recordPeerHTMLArray = [];
  }
}

// Application controller class to manage the overall flow
class AppController {
  constructor() {
    this.dataStore = new DataStore();
    this.dataProcessor = new DataProcessor(this.dataStore);
    this.apiService = new ApiService();

    // Add initialization flag
    this._initialized = false;

    this.initializeEventListeners();
  }

  // Initialize event listeners
  initializeEventListeners() {
    // Prevent duplicate initialization
    if (this._initialized) {
      // console.log("AppController already initialized");
      return;
    }

    // Clear localStorage but preserve any existing selections
    const preservedKeys = ["selectedYears"];
    const savedValues = {};

    // Save values we want to keep
    preservedKeys.forEach((key) => {
      savedValues[key] = localStorage.getItem(key);
    });

    // Clear localStorage
    localStorage.clear();

    // Restore preserved values
    Object.keys(savedValues).forEach((key) => {
      if (savedValues[key]) {
        localStorage.setItem(key, savedValues[key]);
      }
    });

    // Move this line to here - after localStorage operations
    if (
      typeof this.apiService.getRecordsForUniqueClientPeerNames === "function"
    ) {
      // console.log("Loading client names...");
      this.apiService.getRecordsForUniqueClientPeerNames();
    }

    // Initialize dropdowns only if they aren't already populated
    const areasListElement = document.getElementById("options-list-area");
    if (
      areasListElement &&
      (!areasListElement.children.length ||
        areasListElement.children.length <= 1)
    ) {
      // console.log("Initializing areas dropdown");
      addUniqueAreasToOptionsSelectAreasDropdown(areas_Array);
    }

    const typesListElement = document.getElementById("options-list-type");
    if (
      typesListElement &&
      (!typesListElement.children.length ||
        typesListElement.children.length <= 1)
    ) {
      // console.log("Initializing types dropdown");
      addUniqueTypesToOptionsSelectTypeDropdown(types_Array);
    }

    // Set up run button event listener
    const runButton = document.getElementById("run"); // Make sure to use correct ID
    if (runButton) {
      this.runButton = runButton;

      // Remove any existing listeners to prevent duplicates
      const newRunButton = runButton.cloneNode(true);
      runButton.parentNode.replaceChild(newRunButton, runButton);
      this.runButton = newRunButton;

      // Add click listener
      this.runButton.addEventListener(
        "click",
        this.handleRunButtonClick.bind(this)
      );
    }

    // Mark as initialized
    this._initialized = true;
  }

  async createEmptyChart(chart, title) {
    const element = document.getElementById(chart);
    if (!element) return;

    // Clear any existing content
    element.innerHTML = "";

    // Create a message container
    const messageDiv = document.createElement("div");
    messageDiv.className =
      "flex flex-col items-center justify-center h-64 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg";

    // Add an icon
    const icon = document.createElement("div");
    icon.innerHTML = `
        <svg class="w-12 h-12 text-gray-400 dark:text-gray-500 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
        </svg>
      `;

    // Add a title
    const titleElement = document.createElement("h3");
    titleElement.className =
      "mb-2 text-lg font-medium text-gray-900 dark:text-white";
    titleElement.textContent = title || "No Data Available";

    // Add a message
    const message = document.createElement("p");
    message.className = "text-center text-sm text-gray-500 dark:text-gray-400";
    message.textContent =
      "No data could be retrieved for this chart. Try selecting fewer clients or different years.";

    // Assemble the elements
    messageDiv.appendChild(icon);
    messageDiv.appendChild(titleElement);
    messageDiv.appendChild(message);
    element.appendChild(messageDiv);
  }

  // Update validateDataForCharts method with async/await
  async _validateDataForCharts() {
    try {
      // Check if we have any peer or client data
      const peerDataExists = await this._checkForAnyData("*_Peer");
      const clientDataExists = await this._checkForAnyData("*_Client");

      if (!peerDataExists && !clientDataExists) {
        // console.warn("No peer or client data found");
        createToastWarning(
          "No data retrieved. Try selecting fewer clients or different years."
        );
        return false;
      }

      return true;
    } catch (error) {
      // console.error("Error validating chart data:", error);
      return false;
    }
  }

  // Update checkForAnyData helper method with async/await
  async _checkForAnyData(pattern) {
    // Check all data categories
    const categories = [
      "generalData",
      "cashData",
      "assetData",
      "incomeData",
      "expenseData",
    ];

    for (const category of categories) {
      const data = localStorage.getItem(category);
      if (!data || data === "{}") continue;

      try {
        const parsedData = JSON.parse(data);

        // Check for any keys matching the pattern
        const keys = Object.keys(parsedData);
        if (
          keys.some((key) =>
            pattern === "*_Peer"
              ? key.endsWith("_Peer")
              : key.endsWith("_Client")
          )
        ) {
          return true;
        }
      } catch (e) {
        // console.error(`Error parsing ${category}:`, e);
      }
    }

    return false;
  }

  // Handle the run button click
  async handleRunButtonClick() {
    // console.log("handleRunButtonClick() called");

    try {
      // Show loading indicator
      showApiLoadingFunction("open", "api");

      // Process selected years
      let selectedYears;
      try {
        selectedYears = this.processSelectedYears();
      } catch (error) {
        // console.error("Error processing selected years:", error);
        showApiLoadingFunction("close");

        this.enableGenerateReportsButton();

        return;
      }

      this.saveSelectedYearsToLocalStorage(selectedYears);

      // Check for selected clients
      if (
        !window.selectedClients_Array ||
        window.selectedClients_Array.size === 0
      ) {
        // console.warn("No clients selected");
        createToastWarning("Please select at least one client");
        showApiLoadingFunction("close");

        // Re-enable generateReports button if it exists
        this.enableGenerateReportsButton();

        return;
      }

      // Log selected data for debugging
      // console.log("Selected years:", selectedYears);
      // console.log(
      //   "Selected clients:",
      //   Array.from(window.selectedClients_Array)
      // );
      // console.log(
      //   "Selected areas:",
      //   Array.from(window.selectedAreas_Array || [])
      // );
      // console.log(
      //   "Selected types:",
      //   Array.from(window.selectedTypes_Array || [])
      // );

      // Clear existing data
      if (this.dataStore && typeof this.dataStore.clear === "function") {
        this.dataStore.clear();
      }

      if (
        this.apiService &&
        typeof this.apiService.clearRecords === "function"
      ) {
        this.apiService.clearRecords();
      }

      // Clear chart data cache to force fresh calculations
      if (window.chartDataCache) {
        window.chartDataCache = {};
      }

// Fetch peer data and refresh client counts on every run.
let recordsPeer = [];

try {
  const fetchedRecords =
    await this.apiService.getRecordsForPeer(selectedYears);

  if (fetchedRecords && fetchedRecords.length > 0) {
    recordsPeer = await validateAndNormalizeRecords(fetchedRecords);
  }
} catch (error) {
  recordsPeer = [];
  createToastWarning(
    "Error fetching peer data. Please try again or adjust your filters."
  );
}

window.recordsPeer = recordsPeer;
countUniqueClients(recordsPeer);

if (getChartableYears().length === 0) {
  if (typeof chartManager !== "undefined") {
    chartManager.destroyAllCharts();
  }

  if (window.reportComponent) {
    window.reportComponent.clearReportTables();
  }

  createToastWarning(
    "No selected years have at least 3 unique peer clients. Adjust your filters and run again."
  );

  showApiLoadingFunction("close");
  return;
}


      // Fetch client data with error handling
      let recordsClient;
      try {
        recordsClient = await this.apiService.getRecordsForClient(
          selectedYears
        );

        window.testRecordsClient = recordsClient;


        if (!recordsClient || recordsClient.length === 0) {
          // console.warn("No client records returned");
          // Continue anyway, we might have peer data
        } else {
          // Process client records
          recordsClient = await validateAndNormalizeRecords(recordsClient);

          window.recordsClientSelectedYears = recordsClient;
          window.monthYearEnd = recordsClient[
            recordsClientSelectedYears.length - 1
          ].querySelector("fiscal_ye_date_formatted_month").textContent;
          // console.log(`Normalized ${recordsClient.length} client records`);
        }
      } catch (error) {
        // console.error("Error fetching client data:", error);
        createToastWarning("Error fetching client data. Please try again.");
        // Continue anyway, we might have peer data
      }

      // Check if we have any data at all
      if (
        (!recordsPeer || recordsPeer.length === 0) &&
        (!recordsClient || recordsClient.length === 0)
      ) {
        // console.error("No data available for either peer or client");
        createToastWarning(
          "No data retrieved. Try selecting fewer clients or different years."
        );
        showApiLoadingFunction("close");
        return;
      }

      // Process the data
      try {
        this.dataProcessor.processAllData(
          getChartableYears(),
          recordsPeer || [],
          recordsClient || []
        );
      } catch (error) {
        // console.error("Error processing data:", error);
        createToastWarning("Error processing data. Please try again.");
        showApiLoadingFunction("close");
        return;
      }

      // Validate data for charts
      const hasValidData = await this._validateDataForCharts();
      if (!hasValidData) {
        // console.warn("No valid data for charts");
        showApiLoadingFunction("close");
        return;
      }

      // Display charts
      try {
        this.displayAllComponents();
      } catch (error) {
        // console.error("Error displaying components:", error);
        createToastWarning(
          "Error displaying charts. Please check console for details."
        );
      } finally {
        // Always hide loading indicator
        showApiLoadingFunction("close");
      }
    } catch (err) {
      // console.error("Unexpected error in handleRunButtonClick:", err);
      createToastWarning("An unexpected error occurred. Please try again.");
      showApiLoadingFunction("close");

      // Re-enable generateReports button if it exists
      this.enableGenerateReportsButton();
    } finally {
      // console.log("Finally block in handleRunButtonClick, re-enabling buttons");

      this.enableGenerateReportsButton();
    }
  }

  enableGenerateReportsButton() {
    // console.log("enableGenerateReportsButton called");

    // Re-enable the generate reports button
    const generateReportsBtn = document.getElementById("generateReports");
    if (generateReportsBtn) {
      generateReportsBtn.disabled = false;

      // Use the existing toggle function if available
      if (typeof toggleGenerateReportButtonNormalState === "function") {
        toggleGenerateReportButtonNormalState(generateReportsBtn);
      } else {
        // Fallback for when the toggle function is not available
        generateReportsBtn.textContent = "Generate Reports";
      }

      // Remove any existing listeners to prevent duplicates
      const newBtn = generateReportsBtn.cloneNode(true);
      generateReportsBtn.parentNode.replaceChild(newBtn, generateReportsBtn);

      // Ensure ExcelReportGenerator is available
      if (typeof ExcelReportGenerator === "function") {
        // Create a new instance or use the existing one
        if (!window.excelReportGenerator) {
          window.excelReportGenerator = new ExcelReportGenerator();
        }

        // Add a single click event listener
        newBtn.addEventListener(
          "click",
          window.excelReportGenerator.handleGenerateReport.bind(
            window.excelReportGenerator
          ),
          { once: true } // This ensures the event only fires once per click
        );

        // Expose functions globally for backward compatibility if not already done
        if (!window.createPrintExcel) {
          window.createPrintExcel =
            window.excelReportGenerator.createPrintExcel.bind(
              window.excelReportGenerator
            );
          window.uploadToFile = window.excelReportGenerator.uploadToFile.bind(
            window.excelReportGenerator
          );
          window.uploadSingleToFile =
            window.excelReportGenerator.uploadSingleToFile.bind(
              window.excelReportGenerator
            );
          window.printToExcel = window.excelReportGenerator.printToExcel.bind(
            window.excelReportGenerator
          );
        }
      } else {
        // console.warn(
        //   "ExcelReportGenerator not available. Excel report functionality may be limited."
        // );
      }
    }

    this.enablePrintModalHiddenClass();
  }

  enablePrintModalHiddenClass() {
    // console.log("enablePrintModalHiddenClass called");

    // Hide the print modal footer if it exists
    const printModalFooter = document.getElementById("print_modal_footer");
    if (printModalFooter) {
      // Only add the hidden class if it's not already present
      if (!printModalFooter.classList.contains("hidden")) {
        // console.log("Adding hidden class to print_modal_footer");
        printModalFooter.classList.add("hidden");
      } else {
        // console.log("print_modal_footer already has hidden class");
      }
    } else {
      // console.warn("print_modal_footer element not found!");
    }
  }

  // Process selected years - with better error handling
  processSelectedYears() {
    const selectedYears = getSelectedYearsFromLocalStorage();

    if (!selectedYears) {
      createToastWarning(
        "Error retrieving selected years. Please reload the page and try again."
      );
      throw new Error("Failed to retrieve selected years from localStorage");
    }

    if (!selectedYears.length) {
      createToastWarning("Please select at least one year for data to appear");
      throw new Error("No years selected");
    }

    return selectedYears;
  }

  // Save selected years to localStorage - improved for Sets
  saveSelectedYearsToLocalStorage(selectedYearsData) {
    let selectedYearsArray;

    if (selectedYearsData instanceof Set) {
      // Convert Set to Array
      selectedYearsArray = Array.from(selectedYearsData);
    } else if (Array.isArray(selectedYearsData)) {
      // Already an array
      selectedYearsArray = selectedYearsData;
    } else {
      // console.error(
      //   "Invalid selected years data type:",
      //   typeof selectedYearsData
      // );
      return;
    }

    // Sort years
    selectedYearsArray.sort((a, b) => a - b);

    // Save to localStorage
    localStorage.setItem("selectedYears", JSON.stringify(selectedYearsArray));
  }

  // Display all UI components with error handling
  displayAllComponents() {
    try {
      // Check if we have any valid data to display
      const hasData = this._validateDataForCharts();

      if (!hasData) {
        // console.warn(
        //   "No valid data available for charts. Showing error message to user."
        // );
        createToastWarning(
          "No data retrieved from API. Try adjusting your filters or selecting different years."
        );
        return;
      }

      window.reportComponent.displayReportComponent()
      // Rest of the displayAllComponents method...
    } catch (error) {
      // console.error("Error in displayAllComponents:", error);
      throw error;
    }
  }

  _validateDataForCharts() {
    try {
      // Check localStorage for required data categories
      const categories = [
        "generalData",
        "cashData",
        "assetData",
        "incomeData",
        "expenseData",
      ];

      for (const category of categories) {
        const data = localStorage.getItem(category);
        if (!data || data === "{}") {
          // console.warn(`Missing or empty data for category: ${category}`);
          return false;
        }

        // Try to parse the data to make sure it's valid JSON
        try {
          const parsedData = JSON.parse(data);
          if (Object.keys(parsedData).length === 0) {
            // console.warn(`Empty object for category: ${category}`);
            return false;
          }
        } catch (e) {
          // console.error(`Error parsing ${category}: ${e}`);
          return false;
        }
      }

      return true;
    } catch (error) {
      // console.error("Error validating chart data:", error);
      return false;
    }
  }
}

// Function to restore initial client selection
function restoreInitialClientSelection() {
  if (!window.clientDataStore) {
    // console.warn("Client data store not initialized");
    return;
  }

  // Get all client checkboxes
  const clientCheckboxes = document.querySelectorAll(
    '#options-list-client input[type="checkbox"]'
  );

  // Get the select all checkbox
  const selectAllCheckbox = document.getElementById(
    "select-all-checkbox-client"
  );

  // Clear previous selections
  window.selectedClients_Array.clear();

  // Iterate through all clients and check them
  clientCheckboxes.forEach((checkbox) => {
    // Skip the select all checkbox
    if (checkbox.id === "select-all-checkbox-client") return;

    const clientName = checkbox.value;

    // Always check the checkbox
    checkbox.checked = true;
    window.selectedClients_Array.add(clientName);
  });

  // Ensure select all checkbox is checked
  if (selectAllCheckbox) {
    selectAllCheckbox.checked = true;
    selectAllCheckbox.indeterminate = false;
  }
}

// Add event listener for client data loaded to restore initial selection
document.addEventListener("clientDataLoaded", restoreInitialClientSelection);

// Initialize client dropdown when client data is loaded
document.addEventListener("clientDataLoaded", function (event) {
  // Call the existing function to add clients to dropdown
  addUniqueClientsToOptionsSelectClientDropdown(
    Object.keys(window.clientDataStore)
  );
});

// Minimum unique clients a year must have to be shown on charts
const MIN_UNIQUE_CLIENTS_PER_YEAR = 3;

/**
 * Counts unique clients per fiscal year in filtered peer records.
 * Populates:
 *   window.uniqueClientsByYear      { "2021": Set, "2022": Set, ... }
 *   window.uniqueClientCountByYear  { "2021": 3, "2022": 12, ... }
 *   window.suppressedYears          Set of years below the minimum
 */
function countUniqueClients(records) {
  const peerDialog = document.getElementById("clientsByYearModal");
  if (peerDialog?.open) peerDialog.close();
  window.uniqueClientsByYear = {};
  window.uniqueClientCountByYear = {};
  window.suppressedYears = new Set();

  const element = document.getElementById("uniqueClients");

  if (!records || typeof records.forEach !== "function") {
    if (element) element.textContent = "0";
    return;
  }

  const selectedClients = window.selectedClients_Array
    ? Array.from(window.selectedClients_Array)
    : [];

  // Kept for now so the existing display keeps working until Step 2
  const uniqueClients = new Set();

  try {
    records.forEach((record) => {
      const clientName = record.querySelector(
        "pe___client_informal_name"
      )?.textContent;

      const year = record
        .querySelector("fiscal_ye_date_formatted_year_text")
        ?.textContent?.trim();

      if (!clientName || !selectedClients.includes(clientName)) return;

      uniqueClients.add(clientName);

      if (!year) return;
      if (!window.uniqueClientsByYear[year]) {
        window.uniqueClientsByYear[year] = new Set();
      }
      window.uniqueClientsByYear[year].add(clientName);
    });

    // Include selected years even when no peer clients were found.
const selectedYears = getSelectedYearsFromLocalStorage() || [];

selectedYears.forEach((year) => {
  const yearKey = String(year).trim();

  if (!window.uniqueClientsByYear[yearKey]) {
    window.uniqueClientsByYear[yearKey] = new Set();
  }
});

    // Derive counts + suppressed years
    Object.keys(window.uniqueClientsByYear).forEach((year) => {
      const size = window.uniqueClientsByYear[year].size;
      window.uniqueClientCountByYear[year] = size;
      if (size < MIN_UNIQUE_CLIENTS_PER_YEAR) {
        window.suppressedYears.add(year);
      }
    });

    console.table(window.uniqueClientCountByYear);
    console.log("Suppressed years:", Array.from(window.suppressedYears));

    // --- existing behavior, unchanged for now ---
    const count = uniqueClients.size;
    if (count < MIN_UNIQUE_CLIENTS_PER_YEAR) {
      createToastWarning(
  `There are fewer than ${MIN_UNIQUE_CLIENTS_PER_YEAR} unique clients in the peer records.`
);
    }
    if (element) element.textContent = count;
  } catch (error) {
    console.error("Error counting unique clients:", error);
    if (element) element.textContent = "0";
  }
}

// Toggle button loading/normal states
function toggleButtonLoadingState(btn) {
  btn.innerHTML = `
        <svg aria-hidden="true" role="status" class="inline w-6 h-6 me-3 text-xl colorGreen font-extrabold animate-spin" viewBox="0 0 100 101" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M100 50.5908C100 78.2051 77.6142 100.591 50 100.591C22.3858 100.591 0 78.2051 0 50.5908C0 22.9766 22.3858 0.59082 50 0.59082C77.6142 0.59082 100 22.9766 100 50.5908ZM9.08144 50.5908C9.08144 73.1895 27.4013 91.5094 50 91.5094C72.5987 91.5094 90.9186 73.1895 90.9186 50.5908C90.9186 27.9921 72.5987 9.67226 50 9.67226C27.4013 9.67226 9.08144 27.9921 9.08144 50.5908Z" fill="#E5E7EB"/>
          <path d="M93.9676 39.0409C96.393 38.4038 97.8624 35.9116 97.0079 33.5539C95.2932 28.8227 92.871 24.3692 89.8167 20.348C85.8452 15.1192 80.8826 10.7238 75.2124 7.41289C69.5422 4.10194 63.2754 1.94025 56.7698 1.05124C51.7666 0.367541 46.6976 0.446843 41.7345 1.27873C39.2613 1.69328 37.813 4.19778 38.4501 6.62326C39.0873 9.04874 41.5694 10.4717 44.0505 10.1071C47.8511 9.54855 51.7191 9.52689 55.5402 10.0491C60.8642 10.7766 65.9928 12.5457 70.6331 15.2552C75.2735 17.9648 79.3347 21.5619 82.5849 25.841C84.9175 28.9121 86.7997 32.2913 88.1811 35.8758C89.083 38.2158 91.5421 39.6781 93.9676 39.0409Z" fill="currentColor"/>
        </svg>
        Loading...`;
  btn.disabled = true;
}

const togglePrintPresentationButtonNormalState = (btn) => {
  btn.innerHTML = `
    Print Presentation
    `;
};

const toggleGenerateReportButtonNormalState = (btn) => {
  btn.innerHTML = `
    Generate Trends and Benchmark Reports
    `;
};

function toggleButtonNormalState(btn) {
  btn.innerHTML = `
        <span class='text-xl mr-2'>Run</span>
        <svg class="w-8 h-8 text-2xl text-white" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
          <path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="m7 16 4-4-4-4m6 8 4-4-4-4"/>
        </svg>`;
  btn.disabled = false;
}

// API Client Data Query
let apiCallClientDataForUniqueYears = {
  act: "API_DoQuery",
  query: `{29.EX.${ClientRid}}`,
  clist: "29.191.220.223.366",
};

// Fetch client information
$.get(clientData, apiCallClientDataForUniqueYears)
  .then(async (xml) => {
    recordsClient = await $("record", xml).toArray();

    if (recordsClient.length > 0) {
      firmName = recordsClient[0].children[2].innerHTML;
      document.querySelector("#firmName").textContent = firmName;
      findUniqueYears(recordsClient);
    } else {
      // console.error(
      //   "No records found from this client for the specific years. Maybe check the spelling of clientrid and not clientRid"
      // );
    }
  })
  .catch((err) => {/* console.error(err) */});

// Find and add unique years from data
const findUniqueYears = (data) => {
  // console.log({data});

  if (data) {
    data.forEach((item) => {
      const yearElement = item.querySelector("fiscal_ye_date_formatted_year");
      if (yearElement) {
        const year = yearElement.textContent;

        // Check if the year is not already in yearsData_Array to ensure uniqueness
        if (!yearsData_Array.includes(year)) {
          yearsData_Array.push(year);
        }
      }
    });

    yearsData_Array.sort();
    // console.log({yearsData_Array});

    // Add years to options dropdown
    addUniqueYearsToOptionsSelectDropdown(yearsData_Array);
  }
};

async function validateAndNormalizeRecords(records) {
  // Handle empty or invalid input
  if (!records) {
    // console.warn("Empty records received");
    return [];
  }

  // If records is already an array, process it
  if (Array.isArray(records)) {
    // Create a new array with properly processed records
    const result = [];

    for (const record of records) {
      // If it's a DOM node, return as is
      if (record && typeof record.querySelector === "function") {
        result.push(record);
      }
      // If it's an object but not a DOM node, convert to a simulated DOM-like object
      else if (record && typeof record === "object") {
        // Create a wrapper with querySelector method
        const wrapper = {
          querySelector: function (selector) {
            // Strip any leading underscores or other characters from selector to match property name
            const propName = selector.replace(/^[_.]/, "");
            if (this.hasOwnProperty(propName)) {
              return { textContent: this[propName] };
            }
            return null;
          },
        };

        // Copy all properties from the original record
        Object.assign(wrapper, record);
        result.push(wrapper);
      }
    }

    return result;
  }

  // If records is NodeList or other iterable, convert to array
  if (typeof records[Symbol.iterator] === "function") {
    return Array.from(records);
  }

  // If records is a single object, wrap in array
  if (typeof records === "object") {
    return [records];
  }

  // console.error("Unrecognized records format:", records);
  return [];
}

window.processApiData = function (selectedYears, recordsPeer, recordsClient) {
  // console.log("processApiData called with", {
  //   yearsCount: selectedYears.length,
  //   peerCount: recordsPeer ? recordsPeer.length : 0,
  //   clientCount: recordsClient ? recordsClient.length : 0,
  // });

  // Call the processApiCalls function which will update the dataStore
  if (typeof processApiCalls === "function") {
    const processedData = processApiCalls(
      selectedYears,
      recordsPeer,
      recordsClient
    );

    // Signal that data processing is complete
    document.dispatchEvent(new CustomEvent("dataProcessingComplete"));

    // Attempt to trigger chart initialization
    setTimeout(() => {
      if (typeof enhancedInitializeChartDisplay === "function") {
        // console.log(
        //   "Triggering enhancedInitializeChartDisplay from processApiData"
        // );
        enhancedInitializeChartDisplay();
      } else if (typeof initializeChartDisplay === "function") {
        // console.log("Triggering initializeChartDisplay from processApiData");
        initializeChartDisplay();
      } else if (
        window.systemConnector &&
        typeof window.systemConnector.displayCharts === "function"
      ) {
        // console.log(
        //   "Triggering systemConnector.displayCharts from processApiData"
        // );
        window.systemConnector.displayCharts();
      }
    }, 500);

    return processedData;
  } else {
    // console.error("processApiCalls function not available");

    // Create a fallback function
    if (!window.dataStore) {
      window.dataStore = new DataStore();
    }

    const dataProcessor = new DataProcessor(window.dataStore);
    dataProcessor.processAllData(selectedYears, recordsPeer, recordsClient);

    // Signal completion
    document.dispatchEvent(new CustomEvent("dataProcessingComplete"));

    return {
      generalData: JSON.parse(localStorage.getItem("generalData")),
      cashData: JSON.parse(localStorage.getItem("cashData")),
      assetData: JSON.parse(localStorage.getItem("assetData")),
      incomeData: JSON.parse(localStorage.getItem("incomeData")),
      expenseData: JSON.parse(localStorage.getItem("expenseData")),
      miscData: JSON.parse(localStorage.getItem("miscData")),
    };
  }
};

// Ensure other key components are globally accessible
window.DataStore = DataStore;
window.DataProcessor = DataProcessor;
window.ApiService = ApiService;

// Create global instances if they don't exist
if (!window.dataStore) {
  window.dataStore = new DataStore();
}

if (!window.dataProcessor) {
  window.dataProcessor = new DataProcessor(window.dataStore);
}

window.onload = () => {
  if (!window.appController) {
    window.appController = new AppController();
  }
};

// BEGIN PEER CLIENTS DIALOG - identical UI in both Quickbase applications.
(function () {
  const byId = id => document.getElementById(id);
  const controls = { from: 'clientsByYearFrom', to: 'clientsByYearTo', sort: 'clientsByYearSort', search: 'clientsByYearSearch' };
  const collator = new Intl.Collator(undefined, { sensitivity: 'base', numeric: true });
  let snapshot = {};
  let suppressed = new Set();

  function getView(all = false) {
    const from = byId(controls.from).value;
    const to = byId(controls.to).value;
    const query = all ? '' : byId(controls.search).value.trim().toLocaleLowerCase();
    const years = Object.keys(snapshot).sort(collator.compare).filter(year =>
      all || ((!from || collator.compare(year, from) >= 0) && (!to || collator.compare(year, to) <= 0))
    );
    const rows = [];
    const counts = [];
    years.forEach(year => {
      const names = snapshot[year].filter(name => name.toLocaleLowerCase().includes(query));
      counts.push({year, count: names.length});
      names.forEach(name => rows.push({year, name, empty: false}));
      if (!snapshot[year].length && !query) rows.push({year, name: 'No peer organizations with data for this year.', empty: true});
    });
    const sort = byId(controls.sort).value;
    rows.sort((a, b) => {
      const yearOrder = collator.compare(a.year, b.year);
      const nameOrder = collator.compare(a.name, b.name);
      if (sort === 'name-asc') return nameOrder || yearOrder;
      if (sort === 'name-desc') return -nameOrder || yearOrder;
      return (sort === 'year-desc' ? -yearOrder : yearOrder) || nameOrder;
    });
    if (sort === 'year-desc') counts.reverse();
    return {rows, counts};
  }

  function setCopyMenu(open) {
    byId('clientsByYearCopyMenu').hidden = !open;
    byId('copyClientsByYear').setAttribute('aria-expanded', String(open));
  }

  function render() {
    setCopyMenu(false);
    const view = getView();
    const body = byId('clientsByYearBody');
    body.replaceChildren();
    view.rows.forEach(row => {
      const tr = document.createElement('tr');
      const year = document.createElement('td');
      const label = document.createElement('span');
      label.className = 'pc-year';
      label.textContent = row.year;
      year.append(label);
      if (suppressed.has(row.year)) {
        const note = document.createElement('span');
        note.className = 'pc-note';
        note.textContent = 'Excluded from charts';
        note.title = 'Below the minimum peer count for this year.';
        year.append(note);
      }
      const name = document.createElement('td');
      name.textContent = row.name;
      if (row.empty) name.className = 'pc-empty-year';
      tr.append(year, name);
      body.append(tr);
    });
    if (!view.rows.length) {
      const tr = document.createElement('tr');
      const cell = document.createElement('td');
      cell.colSpan = 2;
      cell.className = 'pc-empty';
      cell.textContent = Object.keys(snapshot).length ? 'No organizations match these filters.' : 'No data yet. Generate a presentation first.';
      tr.append(cell);
      body.append(tr);
    }
    const counts = byId('clientsByYearCounts');
    counts.replaceChildren();
    view.counts.forEach(item => {
      const chip = document.createElement('span');
      chip.className = 'pc-year-chip';
      const year = document.createElement('strong');
      year.textContent = item.year;
      const count = document.createElement('span');
      count.textContent = item.count + (item.count === 1 ? ' client' : ' clients');
      chip.append(year, count);
      counts.append(chip);
    });
    const populated = view.rows.filter(row => !row.empty);
    const unique = new Set(populated.map(row => row.name)).size;
    byId('clientsByYearSummary').textContent = unique + ' unique organizations | ' + view.counts.length + ' years | ' + populated.length + ' organization-year entries';
    byId('clientsByYearStatus').textContent = '';
    body.closest('.pc-table-wrap').scrollTop = 0;
  }

  function open() {
    snapshot = Object.fromEntries(Object.entries(window.uniqueClientsByYear || {}).map(([year, names]) =>
      [String(year), Array.from(new Set(names))]
    ));
    suppressed = new Set(Array.from(window.suppressedYears || [], String));
    const years = Object.keys(snapshot).sort(collator.compare);
    ['from', 'to'].forEach(key => {
      const select = byId(controls[key]);
      select.replaceChildren();
      years.forEach(year => {
        const option = document.createElement('option');
        option.value = year;
        option.textContent = year;
        select.append(option);
      });
      select.disabled = !years.length;
      select.value = (key === 'from' ? years[0] : years[years.length - 1]) || '';
    });
    byId(controls.sort).value = 'year-asc';
    byId(controls.search).value = '';
    render();
    byId('clientsByYearModal').showModal();
  }

  async function copy(all) {
    const view = getView(all);
    setCopyMenu(false);
    const status = byId('clientsByYearStatus');
    if (!view.rows.length) {
      status.textContent = 'No results to copy.';
      byId('copyClientsByYear').focus();
      return;
    }
    // TSV pastes into spreadsheet columns. Escape formula-leading names as text.
    const cell = value => {
      const text = String(value).replace(/[\t\r\n]+/g, ' ');
      return /^[=+@-]/.test(text) ? "'" + text : text;
    };
    const lines = ['Year\tOrganization\tChart status', ...view.rows.map(row =>
      [row.year, row.name, suppressed.has(row.year) ? 'Below minimum - excluded from charts' : ''].map(cell).join('\t')
    )];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      status.textContent = (all ? 'Full list copied' : 'Viewed results copied') + ': ' + view.rows.filter(row => !row.empty).length + ' organization-year entries.';
    } catch (error) {
      status.textContent = 'Clipboard access was blocked. Allow clipboard access in your browser and try again.';
    }
    byId('copyClientsByYear').focus();
  }

  document.addEventListener('click', event => {
    const target = event.target.closest('button');
    const id = target?.id;
    const modal = byId('clientsByYearModal');
    if (!modal) return;
    if (id === 'viewClientsByYear') open();
    else if (id === 'closeClientsByYear') modal.close();
    else if (id === 'copyClientsByYear') {
      const opening = byId('clientsByYearCopyMenu').hidden;
      setCopyMenu(opening);
      if (opening) byId('copyClientsByYearViewed').focus();
    }
    else if (id === 'copyClientsByYearViewed') copy(false);
    else if (id === 'copyClientsByYearAll') copy(true);
    else if (!event.target.closest('.pc-copy')) setCopyMenu(false);
  });

  document.addEventListener('change', event => {
    const id = event.target.id;
    if (![controls.from, controls.to, controls.sort].includes(id)) return;
    const from = byId(controls.from);
    const to = byId(controls.to);
    if (collator.compare(from.value, to.value) > 0) {
      if (id === controls.from) to.value = from.value;
      else from.value = to.value;
    }
    render();
  });
  document.addEventListener('input', event => {
    if (event.target.id === controls.search) render();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && byId('clientsByYearModal')?.open && !byId('clientsByYearCopyMenu').hidden) {
      event.preventDefault();
      setCopyMenu(false);
      byId('copyClientsByYear').focus();
    }
  });
})();
// END PEER CLIENTS DIALOG
