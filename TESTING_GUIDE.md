# 🧪 **Enterprise Architecture Visualization - Testing Guide**

## **Overview**
This guide provides comprehensive testing instructions for the Enterprise Architecture Visualization application, including manual testing procedures, automated tests, and sample data.

## **📋 Table of Contents**
1. [Environment Setup](#environment-setup)
2. [Manual Testing Procedures](#manual-testing-procedures)
3. [Sample Data](#sample-data)
4. [Automated Testing](#automated-testing)
5. [Performance Testing](#performance-testing)
6. [Browser Compatibility](#browser-compatibility)
7. [Accessibility Testing](#accessibility-testing)
8. [Security Testing](#security-testing)

---

## **🔧 Environment Setup**

### **Prerequisites**
- Node.js v18+ and npm
- Modern web browser (Chrome, Firefox, Safari, Edge)
- Excel files for testing (provided in sample data)

### **Installation Steps**
```bash
# Navigate to project directory
cd enterprise-architecture-viz

# Install dependencies
npm install

# Start development server
npm run dev
```

### **Alternative Setup (if npm issues persist)**
```bash
# Use npx directly
npx vite --port 5173

# Or use yarn if available
yarn install
yarn dev
```

---

## **🔍 Manual Testing Procedures**

### **1. Application Startup Test**
**Objective**: Verify the application loads correctly

**Steps**:
1. Open browser and navigate to `http://localhost:5173`
2. Verify the application title appears: "Enterprise Architecture Visualization"
3. Check that both "Visualization" and "Analytics" tabs are visible
4. Confirm the upload area is displayed

**Expected Results**:
- ✅ Application loads without errors
- ✅ Header displays correctly
- ✅ Navigation tabs are functional
- ✅ Upload zone is visible

### **2. File Upload Test**
**Objective**: Test Excel file upload functionality

**Steps**:
1. Click on the upload area
2. Select an Excel file (use sample data provided)
3. Wait for processing indicator
4. Verify entities are displayed

**Expected Results**:
- ✅ File selection dialog opens
- ✅ Loading indicator appears during processing
- ✅ Entities are displayed in cards
- ✅ Layer badges show correct colors

### **3. Visualization View Test**
**Objective**: Test the main visualization features

**Steps**:
1. Upload a sample Excel file
2. Verify entity cards are displayed
3. Check layer color coding (Strategic=Blue, Tactical=Green, etc.)
4. Test responsive layout on different screen sizes

**Expected Results**:
- ✅ Entity cards display correctly
- ✅ Layer colors are accurate
- ✅ Responsive design works
- ✅ Hover effects function

### **4. Analytics Dashboard Test**
**Objective**: Test analytics view functionality

**Steps**:
1. Click "Analytics" tab
2. Verify dashboard metrics are displayed
3. Check health score, entity count, and layer coverage
4. Test metric calculations

**Expected Results**:
- ✅ Analytics dashboard loads
- ✅ Metrics are calculated correctly
- ✅ Health score is displayed
- ✅ Entity count matches uploaded data

### **5. Theme and UI Test**
**Objective**: Test UI components and styling

**Steps**:
1. Verify all UI elements are styled correctly
2. Check button hover states
3. Test responsive design
4. Verify color scheme consistency

**Expected Results**:
- ✅ All elements are properly styled
- ✅ Hover effects work
- ✅ Responsive design functions
- ✅ Color scheme is consistent

---

## **📊 Sample Data**

### **Sample Excel Template**
Create an Excel file with the following columns:

| Entity ID | Entity Name | Layer | Domain | Description | Parent Entity | Relationships |
|-----------|-------------|-------|--------|-------------|---------------|---------------|
| EA001 | Customer Portal | Strategic | Customer Management | Web application for customer self-service | | EA002, EA003 |
| EA002 | CRM System | Tactical | Customer Management | Customer relationship management system | EA001 | EA003 |
| EA003 | Database | Cross-cutting | IT | Customer data storage | EA002 | |

### **Test Data Sets**

#### **Small Dataset (10 entities)**
```csv
Entity ID,Entity Name,Layer,Domain,Description
EA001,Customer Portal,Strategic,Customer Management,Web application for customer self-service
EA002,CRM System,Tactical,Customer Management,Customer relationship management system
EA003,Database,Cross-cutting,IT,Customer data storage
EA004,Payment Gateway,Operational,Finance,Payment processing system
EA005,Inventory System,Tactical,Operations,Inventory management
```

#### **Medium Dataset (50 entities)**
- Include multiple domains: Customer Management, Finance, Operations, IT, HR
- Mix of all layers: Strategic, Tactical, Operational, Cross-cutting
- Various relationship types

#### **Large Dataset (200+ entities)**
- Enterprise-scale architecture
- Complex relationships
- Multiple domains and layers

---

## **🤖 Automated Testing**

### **Unit Tests**
```bash
# Run unit tests
npm run test

# Run tests with coverage
npm run test:coverage
```

### **Integration Tests**
```bash
# Run integration tests
npm run test:integration
```

### **E2E Tests**
```bash
# Run end-to-end tests
npm run test:e2e
```

### **Test Coverage Areas**
- ✅ File upload functionality
- ✅ Data parsing and validation
- ✅ Entity visualization
- ✅ Analytics calculations
- ✅ UI interactions
- ✅ Responsive design
- ✅ Error handling

---

## **⚡ Performance Testing**

### **Load Testing**
**Objective**: Test application performance with large datasets

**Test Scenarios**:
1. **Small Dataset (10 entities)**: Should load in < 1 second
2. **Medium Dataset (50 entities)**: Should load in < 3 seconds
3. **Large Dataset (200+ entities)**: Should load in < 10 seconds

**Performance Metrics**:
- First Contentful Paint (FCP): < 1.5s
- Largest Contentful Paint (LCP): < 2.5s
- First Input Delay (FID): < 100ms
- Cumulative Layout Shift (CLS): < 0.1

### **Memory Usage Testing**
- Monitor memory usage during large file processing
- Check for memory leaks during extended use
- Verify garbage collection works properly

---

## **🌐 Browser Compatibility**

### **Supported Browsers**
- ✅ Chrome 90+
- ✅ Firefox 88+
- ✅ Safari 14+
- ✅ Edge 90+

### **Testing Checklist**
- [ ] Application loads correctly
- [ ] File upload works
- [ ] Visualization displays properly
- [ ] Analytics dashboard functions
- [ ] Responsive design works
- [ ] No console errors

---

## **♿ Accessibility Testing**

### **WCAG 2.1 Compliance**
- [ ] Keyboard navigation works
- [ ] Screen reader compatibility
- [ ] Color contrast meets standards
- [ ] Focus indicators are visible
- [ ] Alt text for images
- [ ] Semantic HTML structure

### **Testing Tools**
- Chrome DevTools Lighthouse
- axe-core browser extension
- WAVE Web Accessibility Evaluator

---

## **🔒 Security Testing**

### **Input Validation**
- [ ] File type validation
- [ ] File size limits
- [ ] XSS prevention
- [ ] SQL injection prevention (if applicable)

### **Data Handling**
- [ ] Secure file processing
- [ ] No sensitive data exposure
- [ ] Proper error handling

---

## **🐛 Bug Reporting**

### **Issue Template**
```
**Bug Title**: [Brief description]

**Steps to Reproduce**:
1. [Step 1]
2. [Step 2]
3. [Step 3]

**Expected Behavior**: [What should happen]

**Actual Behavior**: [What actually happens]

**Environment**:
- Browser: [Chrome/Firefox/Safari/Edge]
- Version: [Browser version]
- OS: [Windows/Mac/Linux]
- Node.js: [Version]

**Screenshots**: [If applicable]

**Console Errors**: [Any error messages]
```

---

## **📈 Success Metrics**

### **Functional Requirements**
- ✅ File upload and parsing works
- ✅ Entity visualization displays correctly
- ✅ Analytics calculations are accurate
- ✅ UI is responsive and accessible
- ✅ Error handling is robust

### **Performance Requirements**
- ✅ Load time < 3 seconds for medium datasets
- ✅ Memory usage remains stable
- ✅ No memory leaks during extended use

### **Quality Requirements**
- ✅ No critical bugs
- ✅ All major browsers supported
- ✅ Accessibility standards met
- ✅ Security requirements satisfied

---

## **🔄 Continuous Testing**

### **Automated Checks**
- [ ] Unit tests pass
- [ ] Integration tests pass
- [ ] E2E tests pass
- [ ] Performance benchmarks met
- [ ] Security scans clean

### **Manual Verification**
- [ ] UI/UX review
- [ ] Accessibility audit
- [ ] Cross-browser testing
- [ ] User acceptance testing

---

## **📞 Support and Troubleshooting**

### **Common Issues**

#### **Development Server Won't Start**
```bash
# Check Node.js version
node --version

# Clear npm cache
npm cache clean --force

# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
```

#### **TypeScript Errors**
```bash
# Run type check
npm run type-check

# Fix linting issues
npm run lint:fix
```

#### **Build Issues**
```bash
# Clean build
rm -rf dist
npm run build

# Check for errors
npm run build:analyze
```

### **Getting Help**
- Check the documentation in `/docs/`
- Review error logs in browser console
- Test with sample data provided
- Contact development team for issues

---

## **✅ Testing Checklist**

### **Pre-Testing Setup**
- [ ] Environment configured correctly
- [ ] Dependencies installed
- [ ] Development server running
- [ ] Sample data prepared

### **Core Functionality**
- [ ] Application loads
- [ ] File upload works
- [ ] Visualization displays
- [ ] Analytics function
- [ ] UI interactions work

### **Quality Assurance**
- [ ] Performance acceptable
- [ ] No console errors
- [ ] Responsive design works
- [ ] Accessibility standards met
- [ ] Security requirements satisfied

### **Documentation**
- [ ] Test results documented
- [ ] Issues reported
- [ ] Feedback provided
- [ ] Recommendations made

---

**🎯 Goal**: Ensure the Enterprise Architecture Visualization application meets all functional, performance, and quality requirements for production deployment.

**📅 Last Updated**: July 2024
**👥 Maintained By**: Development Team 