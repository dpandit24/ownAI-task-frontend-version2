"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { ChevronLeft, Trash2, Plus, Minus } from "lucide-react"

// Type definitions for form data structure
interface Talent {
  id: string
  name: string
  isSelected: boolean // Tracks checkbox state for talent selection
  contractDuration: string
  billRate: string
  currency: string
  standardTimeBR: string
  standardCurrency: string
  overTimeBR: string
  overCurrency: string
}

interface TalentSection {
  id: string
  jobTitle: string
  jobId: string
  talents: Talent[]
  isExpanded: boolean // Controls section expand/collapse state
}

export default function PurchaseOrderForm() {
  // View mode state - switches between edit and read-only view after saving
  const [isViewMode, setIsViewMode] = useState(false)

  // Main form data state
  const [formData, setFormData] = useState({
    clientName: "",
    purchaseOrderType: "",
    purchaseOrderNo: "",
    receivedOn: "",
    receivedFromName: "",
    receivedFromEmail: "",
    poStartDate: "",
    poEndDate: "",
    budget: "",
    currency: "",
  })

  // Form validation errors state
  const [errors, setErrors] = useState<Record<string, string>>({})

  // Talent sections state - manages dynamic talent sections with default data
  const [talentSections, setTalentSections] = useState<TalentSection[]>([
    {
      id: "1",
      jobTitle: "Application Development",
      jobId: "OWNAT_234",
      isExpanded: true,
      talents: [
        {
          id: "t1",
          name: "Monika Goyal Test",
          isSelected: false,
          contractDuration: "",
          billRate: "",
          currency: "USD - Dollars ($)",
          standardTimeBR: "",
          standardCurrency: "USD - Dollars ($)",
          overTimeBR: "",
          overCurrency: "USD - Dollars ($)",
        },
        {
          id: "t2",
          name: "shaili khatri",
          isSelected: false,
          contractDuration: "",
          billRate: "",
          currency: "USD - Dollars ($)",
          standardTimeBR: "",
          standardCurrency: "USD - Dollars ($)",
          overTimeBR: "",
          overCurrency: "USD - Dollars ($)",
        },
      ],
    },
  ])

  // Creates a new talent section with default structure (Job Title + 2 talents)
  const addTalentSection = () => {
    const newSection: TalentSection = {
      id: Date.now().toString(),
      jobTitle: "Application Development",
      jobId: "OWNAT_234",
      talents: [
        {
          id: `t${Date.now()}_1`,
          name: "Monika Goyal Test",
          isSelected: false,
          contractDuration: "",
          billRate: "",
          currency: "USD - Dollars ($)",
          standardTimeBR: "",
          standardCurrency: "USD - Dollars ($)",
          overTimeBR: "",
          overCurrency: "USD - Dollars ($)",
        },
        {
          id: `t${Date.now()}_2`,
          name: "shaili khatri",
          isSelected: false,
          contractDuration: "",
          billRate: "",
          currency: "USD - Dollars ($)",
          standardTimeBR: "",
          standardCurrency: "USD - Dollars ($)",
          overTimeBR: "",
          overCurrency: "USD - Dollars ($)",
        },
      ],
      isExpanded: true,
    }
    setTalentSections([...talentSections, newSection])
  }

  const removeTalentSection = (sectionId: string) => {
    setTalentSections(talentSections.filter((section) => section.id !== sectionId))
  }

  const updateTalentSection = (sectionId: string, field: keyof TalentSection, value: string | boolean) => {
    setTalentSections(
      talentSections.map((section) => (section.id === sectionId ? { ...section, [field]: value } : section)),
    )
  }

  const toggleTalentSection = (sectionId: string) => {
    setTalentSections(
      talentSections.map((section) =>
        section.id === sectionId ? { ...section, isExpanded: !section.isExpanded } : section,
      ),
    )
  }

  const updateTalent = (sectionId: string, talentId: string, field: keyof Talent, value: string) => {
    setTalentSections(
      talentSections.map((section) =>
        section.id === sectionId
          ? {
              ...section,
              talents: section.talents.map((talent) =>
                talent.id === talentId ? { ...talent, [field]: value } : talent,
              ),
            }
          : section,
      ),
    )
  }

  const removeTalentFromSection = (sectionId: string, talentId: string) => {
    setTalentSections(
      talentSections.map((section) =>
        section.id === sectionId
          ? { ...section, talents: section.talents.filter((talent) => talent.id !== talentId) }
          : section,
      ),
    )
  }

  // Handles talent selection with PO type validation (Individual vs Group)
  const toggleTalentSelection = (sectionId: string, talentId: string) => {
    if (formData.purchaseOrderType === "individual-po") {
      // For Individual PO, uncheck all other talents first (only one allowed)
      setTalentSections(
        talentSections.map((section) => ({
          ...section,
          talents: section.talents.map((talent) => ({
            ...talent,
            isSelected: talent.id === talentId ? !talent.isSelected : false,
          })),
        })),
      )
    } else {
      // For Group PO, allow multiple selections
      setTalentSections(
        talentSections.map((section) =>
          section.id === sectionId
            ? {
                ...section,
                talents: section.talents.map((talent) =>
                  talent.id === talentId ? { ...talent, isSelected: !talent.isSelected } : talent,
                ),
              }
            : section,
        ),
      )
    }
  }

  // Comprehensive form validation with business rules
  const validateForm = () => {
    const newErrors: Record<string, string> = {}

    // Required field validations
    if (!formData.clientName) newErrors.clientName = "Client Name is required"
    if (!formData.purchaseOrderType) newErrors.purchaseOrderType = "Purchase Order Type is required"
    if (!formData.purchaseOrderNo) newErrors.purchaseOrderNo = "Purchase Order No is required"
    if (!formData.receivedOn) newErrors.receivedOn = "Received On date is required"
    if (!formData.receivedFromName) newErrors.receivedFromName = "Received From Name is required"
    if (!formData.receivedFromEmail) newErrors.receivedFromEmail = "Received From Email ID is required"
    if (!formData.poStartDate) newErrors.poStartDate = "PO Start Date is required"
    if (!formData.poEndDate) newErrors.poEndDate = "PO End Date is required"
    if (!formData.budget) newErrors.budget = "Budget is required"

    // Email format validation
    if (formData.receivedFromEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.receivedFromEmail)) {
      newErrors.receivedFromEmail = "Please enter a valid email address"
    }

    // Budget validation (numeric, max 5 digits)
    if (formData.budget) {
      if (!/^\d+$/.test(formData.budget)) {
        newErrors.budget = "Budget must be numeric"
      } else if (formData.budget.length > 5) {
        newErrors.budget = "Budget must not exceed 5 digits"
      }
    }

    // Date validation (End date cannot be before Start date)
    if (formData.poStartDate && formData.poEndDate && new Date(formData.poEndDate) < new Date(formData.poStartDate)) {
      newErrors.poEndDate = "PO End Date cannot be before PO Start Date"
    }

    // PO Type specific talent selection validation
    const selectedTalents = talentSections.flatMap((section) => section.talents.filter((talent) => talent.isSelected))

    if (formData.purchaseOrderType === "individual-po" && selectedTalents.length > 1) {
      newErrors.talentSelection = "Individual PO allows selection of only one talent"
    } else if (formData.purchaseOrderType === "group-po" && selectedTalents.length < 2) {
      newErrors.talentSelection = "Group PO requires at least two talents to be selected"
    }

    // Section-level validation (at least one talent per section)
    talentSections.forEach((section, index) => {
      const sectionSelectedTalents = section.talents.filter((talent) => talent.isSelected)
      if (sectionSelectedTalents.length === 0) {
        newErrors[`section_${section.id}_talent`] = `At least one talent must be selected in section ${index + 1}`
      }
    })

    // Selected talent field validation (mandatory fields for checked talents)
    talentSections.forEach((section) => {
      section.talents.forEach((talent) => {
        if (talent.isSelected) {
          if (!talent.contractDuration) {
            newErrors[`${talent.id}_contractDuration`] = `Contract Duration is required for ${talent.name}`
          }
          if (!talent.billRate) {
            newErrors[`${talent.id}_billRate`] = `Bill Rate is required for ${talent.name}`
          }
          if (!talent.standardTimeBR) {
            newErrors[`${talent.id}_standardTimeBR`] = `Standard Time BR is required for ${talent.name}`
          }
          if (!talent.overTimeBR) {
            newErrors[`${talent.id}_overTimeBR`] = `Over Time BR is required for ${talent.name}`
          }
        }
      })
    })

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const updateFormField = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }))
    }
  }

  // Form submission handler with validation
  const handleSave = () => {
    if (validateForm()) {
      console.log("Form is valid, saving...")
      setIsViewMode(true) // Switch to read-only view mode after successful save
      // Add actual save logic here
    } else {
      console.log("Form has validation errors")
    }
  }

  // Resets form to initial state and returns to edit mode
  const handleReset = () => {
    setFormData({
      clientName: "",
      purchaseOrderType: "",
      purchaseOrderNo: "",
      receivedOn: "",
      receivedFromName: "",
      receivedFromEmail: "",
      poStartDate: "",
      poEndDate: "",
      budget: "",
      currency: "",
    })
    setTalentSections([
      {
        id: "1",
        jobTitle: "Application Development",
        jobId: "OWNAT_234",
        isExpanded: true,
        talents: [
          {
            id: "t1",
            name: "Monika Goyal Test",
            isSelected: false,
            contractDuration: "",
            billRate: "",
            currency: "USD - Dollars ($)",
            standardTimeBR: "",
            standardCurrency: "USD - Dollars ($)",
            overTimeBR: "",
            overCurrency: "USD - Dollars ($)",
          },
          {
            id: "t2",
            name: "shaili khatri",
            isSelected: false,
            contractDuration: "",
            billRate: "",
            currency: "USD - Dollars ($)",
            standardTimeBR: "",
            standardCurrency: "USD - Dollars ($)",
            overTimeBR: "",
            overCurrency: "USD - Dollars ($)",
          },
        ],
      },
    ])
    setErrors({})
    setIsViewMode(false) // Return to edit mode
  }

  return (
    <div className="min-h-screen bg-gray-50 p-2 sm:p-4 lg:p-6">
      <div className="max-w-full mx-auto px-2 sm:px-4">
        {/* Header with back button and dynamic title */}
        <div className="flex items-center gap-3 mb-4 sm:mb-6">
          <Button variant="ghost" size="sm" className="p-1">
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <h1 className="text-lg sm:text-xl font-semibold text-gray-900">
            Purchase Order | {isViewMode ? "View" : "New"}
          </h1>
        </div>

        <Card className="bg-white shadow-sm">
          <CardContent className="p-3 sm:p-4 lg:p-6">
            {/* Top Form Section - Row 1: Client, PO Type, PO Number, Received On */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-2 mb-4">
              <div className="space-y-2">
                <Label htmlFor="clientName" className="text-sm font-medium text-gray-700">
                  Client Name <span className="text-red-500">*</span>
                </Label>
                <Select
                  value={formData.clientName}
                  onValueChange={(value) => updateFormField("clientName", value)}
                  disabled={isViewMode}
                >
                  <SelectTrigger
                    className={`w-full cursor-pointer ${errors.clientName ? "border-red-500" : ""} ${isViewMode ? "bg-gray-50" : ""}`}
                  >
                    <SelectValue placeholder="Select client" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="collabara">Collabara - Collabara Inc</SelectItem>
                  </SelectContent>
                </Select>
                {errors.clientName && <p className="text-red-500 text-xs">{errors.clientName}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="poType" className="text-sm font-medium text-gray-700">
                  Purchase Order Type <span className="text-red-500">*</span>
                </Label>
                <Select
                  value={formData.purchaseOrderType}
                  onValueChange={(value) => updateFormField("purchaseOrderType", value)}
                  disabled={isViewMode}
                >
                  <SelectTrigger
                    className={`w-full cursor-pointer ${errors.purchaseOrderType ? "border-red-500" : ""} ${isViewMode ? "bg-gray-50" : ""}`}
                  >
                    <SelectValue placeholder="Select PO type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="group-po">Group PO</SelectItem>
                    <SelectItem value="individual-po">Individual PO</SelectItem>
                  </SelectContent>
                </Select>
                {errors.purchaseOrderType && <p className="text-red-500 text-xs">{errors.purchaseOrderType}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="poNumber" className="text-sm font-medium text-gray-700">
                  Purchase Order No <span className="text-red-500">*</span>
                </Label>
                <Input
                  value={formData.purchaseOrderNo}
                  onChange={(e) => updateFormField("purchaseOrderNo", e.target.value)}
                  placeholder="PO Number"
                  className={`w-full ${errors.purchaseOrderNo ? "border-red-500" : ""} ${isViewMode ? "bg-gray-50" : ""}`}
                  disabled={isViewMode}
                />
                {errors.purchaseOrderNo && <p className="text-red-500 text-xs">{errors.purchaseOrderNo}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="receivedOn" className="text-sm font-medium text-gray-700">
                  Received On <span className="text-red-500">*</span>
                </Label>
                <div className="relative">
                  <Input
                    type="date"
                    value={formData.receivedOn}
                    onChange={(e) => updateFormField("receivedOn", e.target.value)}
                    placeholder="Received On"
                    className={`w-full pr-10 ${errors.receivedOn ? "border-red-500" : ""} ${isViewMode ? "bg-gray-50" : ""} [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:right-2 [&::-webkit-calendar-picker-indicator]:top-1/2 [&::-webkit-calendar-picker-indicator]:-translate-y-1/2`}
                    disabled={isViewMode}
                  />
                </div>
                {errors.receivedOn && <p className="text-red-500 text-xs">{errors.receivedOn}</p>}
              </div>
            </div>

            {/* Second Form Section - Row 2: Received From, Dates, Budget, Currency */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 sm:gap-2 mb-6 sm:mb-8">
              <div className="space-y-2">
                <Label htmlFor="receivedFrom" className="text-sm font-medium text-gray-700">
                  Received From <span className="text-red-500">*</span>
                </Label>
                <Input
                  value={formData.receivedFromName}
                  onChange={(e) => updateFormField("receivedFromName", e.target.value)}
                  placeholder="Received From Name"
                  className={`w-full ${errors.receivedFromName ? "border-red-500" : ""} ${isViewMode ? "bg-gray-50" : ""}`}
                  disabled={isViewMode}
                />
                {errors.receivedFromName && <p className="text-red-500 text-xs">{errors.receivedFromName}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="receivedFromEmail" className="text-sm font-medium text-gray-700">
                  Received From Email ID <span className="text-red-500">*</span>
                </Label>
                <Input
                  type="email"
                  value={formData.receivedFromEmail}
                  onChange={(e) => updateFormField("receivedFromEmail", e.target.value)}
                  placeholder="Received From Email ID"
                  className={`w-full ${errors.receivedFromEmail ? "border-red-500" : ""} ${isViewMode ? "bg-gray-50" : ""}`}
                  disabled={isViewMode}
                />
                {errors.receivedFromEmail && <p className="text-red-500 text-xs">{errors.receivedFromEmail}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="poStartDate" className="text-sm font-medium text-gray-700">
                  PO Start Date <span className="text-red-500">*</span>
                </Label>
                <div className="relative">
                  <Input
                    type="date"
                    value={formData.poStartDate}
                    onChange={(e) => updateFormField("poStartDate", e.target.value)}
                    placeholder="Start Date"
                    className={`w-full pr-10 ${errors.poStartDate ? "border-red-500" : ""} ${isViewMode ? "bg-gray-50" : ""} [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:right-2 [&::-webkit-calendar-picker-indicator]:top-1/2 [&::-webkit-calendar-picker-indicator]:-translate-y-1/2`}
                    disabled={isViewMode}
                  />
                </div>
                {errors.poStartDate && <p className="text-red-500 text-xs">{errors.poStartDate}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="poEndDate" className="text-sm font-medium text-gray-700">
                  PO End Date <span className="text-red-500">*</span>
                </Label>
                <div className="relative">
                  <Input
                    type="date"
                    value={formData.poEndDate}
                    onChange={(e) => updateFormField("poEndDate", e.target.value)}
                    min={formData.poStartDate}
                    placeholder="End Date"
                    className={`w-full pr-10 ${errors.poEndDate ? "border-red-500" : ""} ${isViewMode ? "bg-gray-50" : ""} [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:right-2 [&::-webkit-calendar-picker-indicator]:top-1/2 [&::-webkit-calendar-picker-indicator]:-translate-y-1/2`}
                    disabled={isViewMode}
                  />
                </div>
                {errors.poEndDate && <p className="text-red-500 text-xs">{errors.poEndDate}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="budget" className="text-sm font-medium text-gray-700">
                  Budget <span className="text-red-500">*</span>
                </Label>
                <Input
                  type="number"
                  value={formData.budget}
                  onChange={(e) => {
                    const value = e.target.value.replace(/\D/g, "").slice(0, 5)
                    updateFormField("budget", value)
                  }}
                  placeholder="Budget"
                  maxLength={5}
                  className={`w-full ${errors.budget ? "border-red-500" : ""} ${isViewMode ? "bg-gray-50" : ""}`}
                  disabled={isViewMode}
                />
                {errors.budget && <p className="text-red-500 text-xs">{errors.budget}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="currency" className="text-sm font-medium text-gray-700">
                  Currency <span className="text-red-500">*</span>
                </Label>
                <Select
                  value={formData.currency}
                  onValueChange={(value) => updateFormField("currency", value)}
                  disabled={isViewMode}
                >
                  <SelectTrigger className={`w-full cursor-pointer ${isViewMode ? "bg-gray-50" : ""}`}>
                    <SelectValue placeholder="Select currency" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="usd">USD - Dollars ($)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Talent Detail Section - Dynamic sections with expand/collapse */}
            <div className="space-y-4 sm:space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <h2 className="text-base sm:text-lg font-semibold text-gray-900">Talent Detail</h2>
                {!isViewMode && (
                  <div className="relative group">
                    {/* Add Another button with tooltip for Individual PO restriction */}
                    <Button
                      onClick={addTalentSection}
                      variant="outline"
                      size="sm"
                      className={`flex items-center gap-2 bg-transparent w-full sm:w-auto ${
                        formData.purchaseOrderType === "individual-po"
                          ? "opacity-50 cursor-not-allowed"
                          : "cursor-pointer hover:bg-gray-50"
                      }`}
                      disabled={formData.purchaseOrderType === "individual-po"}
                    >
                      <Plus className="h-4 w-4" />
                      Add Another
                    </Button>
                    {/* Tooltip for disabled state */}
                    {formData.purchaseOrderType === "individual-po" && (
                      <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-gray-800 text-white text-xs rounded-md opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap z-10">
                        You cannot add more than 1 talent if Individual PO is selected
                        <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-800"></div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Dynamic talent sections rendering */}
              {talentSections.map((section, sectionIndex) => (
                <div key={section.id} className="border border-gray-200 rounded-lg p-3 sm:p-4 space-y-4">
                  {errors[`section_${section.id}_talent`] && (
                    <p className="text-red-500 text-sm">{errors[`section_${section.id}_talent`]}</p>
                  )}

                  {/* Job Title and ID Row with expand/collapse controls */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-sm font-medium text-gray-700">
                        Job Title/REQ Name <span className="text-red-500">*</span>
                      </Label>
                      <Select
                        value={section.jobTitle}
                        onValueChange={(value) => updateTalentSection(section.id, "jobTitle", value)}
                        disabled={isViewMode}
                      >
                        <SelectTrigger className={`cursor-pointer ${isViewMode ? "bg-gray-50" : ""}`}>
                          <SelectValue placeholder="Select job title" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Application Development">Application Development</SelectItem>
                          <SelectItem value="Business Administrator">Business Administrator</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label className="text-sm font-medium text-gray-700">
                          Job ID/REQ ID <span className="text-red-500">*</span>
                        </Label>
                        {!isViewMode && (
                          <div className="flex items-center gap-2">
                            <Button
                              onClick={() => removeTalentSection(section.id)}
                              variant="ghost"
                              size="sm"
                              className="text-gray-400 hover:text-red-500 p-1 cursor-pointer"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                            <Button
                              onClick={() => toggleTalentSection(section.id)}
                              variant="ghost"
                              size="sm"
                              className="text-gray-400 hover:text-blue-500 p-1 cursor-pointer"
                            >
                              {section.isExpanded ? <Minus className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                            </Button>
                          </div>
                        )}
                      </div>
                      <Input
                        value={section.jobId}
                        onChange={(e) => updateTalentSection(section.id, "jobId", e.target.value)}
                        placeholder="Job ID"
                        className={isViewMode ? "bg-gray-50" : ""}
                        disabled={isViewMode}
                      />
                    </div>
                  </div>

                  {/* Expandable talent details section */}
                  {section.isExpanded && (
                    <div className="space-y-4 sm:space-y-6">
                      {section.talents.map((talent) => (
                        <div key={talent.id} className="space-y-4 pl-2 sm:pl-4 border-l-2 border-gray-100">
                          {/* Talent checkbox and name */}
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-2">
                              <Checkbox
                                id={`talent-${talent.id}`}
                                checked={talent.isSelected}
                                onCheckedChange={() => toggleTalentSelection(section.id, talent.id)}
                                disabled={isViewMode}
                                className="cursor-pointer"
                              />
                              <span className="text-sm font-medium text-gray-700">{talent.name}</span>
                            </div>
                          </div>

                          {/* Contract details grid - responsive 7-column layout */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-3 items-end">
                            <div className="space-y-2">
                              <Label className="text-sm font-medium text-gray-700">
                                Contract Duration {talent.isSelected && <span className="text-red-500">*</span>}
                              </Label>
                              <div className="flex items-center gap-2">
                                <Input
                                  value={talent.contractDuration}
                                  onChange={(e) =>
                                    updateTalent(section.id, talent.id, "contractDuration", e.target.value)
                                  }
                                  placeholder="Contract Duration"
                                  className={`flex-1 ${!talent.isSelected || isViewMode ? "bg-gray-50 text-gray-400" : ""} ${errors[`${talent.id}_contractDuration`] ? "border-red-500" : ""}`}
                                  disabled={!talent.isSelected || isViewMode}
                                />
                                <span className="text-sm text-gray-500 whitespace-nowrap">Months</span>
                              </div>
                              {errors[`${talent.id}_contractDuration`] && (
                                <p className="text-red-500 text-xs">{errors[`${talent.id}_contractDuration`]}</p>
                              )}
                            </div>

                            <div className="space-y-2">
                              <Label className="text-sm font-medium text-gray-700">
                                Bill Rate {talent.isSelected && <span className="text-red-500">*</span>}
                              </Label>
                              <div className="flex items-center gap-2">
                                <Input
                                  value={talent.billRate}
                                  onChange={(e) => updateTalent(section.id, talent.id, "billRate", e.target.value)}
                                  placeholder="Bill Rate"
                                  className={`flex-1 ${!talent.isSelected || isViewMode ? "bg-gray-50 text-gray-400" : ""} ${errors[`${talent.id}_billRate`] ? "border-red-500" : ""}`}
                                  disabled={!talent.isSelected || isViewMode}
                                />
                                <span className="text-sm text-gray-500">/hr</span>
                              </div>
                              {errors[`${talent.id}_billRate`] && (
                                <p className="text-red-500 text-xs">{errors[`${talent.id}_billRate`]}</p>
                              )}
                            </div>

                            <div className="space-y-2">
                              <Label className="text-sm font-medium text-gray-700">Currency</Label>
                              <Select
                                value={talent.currency}
                                onValueChange={(value) => updateTalent(section.id, talent.id, "currency", value)}
                                disabled={!talent.isSelected || isViewMode}
                              >
                                <SelectTrigger
                                  className={`cursor-pointer ${!talent.isSelected || isViewMode ? "bg-gray-50 text-gray-400" : ""}`}
                                >
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="USD - Dollars ($)">USD - Dollars ($)</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>

                            <div className="space-y-2">
                              <Label className="text-sm font-medium text-gray-700">
                                Standard Time BR {talent.isSelected && <span className="text-red-500">*</span>}
                              </Label>
                              <div className="flex items-center gap-2">
                                <Input
                                  value={talent.standardTimeBR}
                                  onChange={(e) =>
                                    updateTalent(section.id, talent.id, "standardTimeBR", e.target.value)
                                  }
                                  placeholder="Std Time BR"
                                  className={`flex-1 ${!talent.isSelected || isViewMode ? "bg-gray-50 text-gray-400" : ""} ${errors[`${talent.id}_standardTimeBR`] ? "border-red-500" : ""}`}
                                  disabled={!talent.isSelected || isViewMode}
                                />
                                <span className="text-sm text-gray-500">/hr</span>
                              </div>
                              {errors[`${talent.id}_standardTimeBR`] && (
                                <p className="text-red-500 text-xs">{errors[`${talent.id}_standardTimeBR`]}</p>
                              )}
                            </div>

                            <div className="space-y-2">
                              <Label className="text-sm font-medium text-gray-700">Currency</Label>
                              <Select
                                value={talent.standardCurrency}
                                onValueChange={(value) =>
                                  updateTalent(section.id, talent.id, "standardCurrency", value)
                                }
                                disabled={!talent.isSelected || isViewMode}
                              >
                                <SelectTrigger className={`cursor-pointer ${isViewMode ? "bg-gray-50" : ""}`}>
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="USD - Dollars ($)">USD - Dollars ($)</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>

                            <div className="space-y-2">
                              <Label className="text-sm font-medium text-gray-700">
                                Over Time BR {talent.isSelected && <span className="text-red-500">*</span>}
                              </Label>
                              <div className="flex items-center gap-2">
                                <Input
                                  value={talent.overTimeBR}
                                  onChange={(e) => updateTalent(section.id, talent.id, "overTimeBR", e.target.value)}
                                  placeholder="Over Time BR"
                                  className={`flex-1 ${!talent.isSelected || isViewMode ? "bg-gray-50 text-gray-400" : ""} ${errors[`${talent.id}_overTimeBR`] ? "border-red-500" : ""}`}
                                  disabled={!talent.isSelected || isViewMode}
                                />
                                <span className="text-sm text-gray-500">/hr</span>
                              </div>
                              {errors[`${talent.id}_overTimeBR`] && (
                                <p className="text-red-500 text-xs">{errors[`${talent.id}_overTimeBR`]}</p>
                              )}
                            </div>

                            {/* Over Time Currency */}
                            <div className="space-y-2 sm:col-span-2 lg:col-span-1">
                              <Label className="text-sm font-medium text-gray-700">Currency</Label>
                              <Select
                                value={talent.overCurrency}
                                onValueChange={(value) => updateTalent(section.id, talent.id, "overCurrency", value)}
                                disabled={!talent.isSelected || isViewMode}
                              >
                                <SelectTrigger className={`cursor-pointer ${isViewMode ? "bg-gray-50" : ""}`}>
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="USD - Dollars ($)">USD - Dollars ($)</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Action buttons with responsive layout */}
            <div className="flex flex-col sm:flex-row justify-end gap-3 mt-6 sm:mt-8 pt-4 sm:pt-6 border-t border-gray-200">
              {errors.talentSelection && <p className="text-red-500 text-sm sm:mr-auto">{errors.talentSelection}</p>}
              {isViewMode ? (
                <Button
                  onClick={handleReset}
                  variant="outline"
                  className="cursor-pointer bg-transparent w-full sm:w-auto"
                >
                  Edit
                </Button>
              ) : (
                <>
                  <Button
                    onClick={handleReset}
                    variant="outline"
                    className="cursor-pointer bg-transparent w-full sm:w-auto"
                  >
                    Reset
                  </Button>
                  <Button onClick={handleSave} className="cursor-pointer w-full sm:w-auto">
                    Save
                  </Button>
                </>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
