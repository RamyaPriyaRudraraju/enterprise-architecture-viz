# Frequently Asked Questions (FAQ)

This FAQ section addresses the most common questions and issues users encounter with the Enterprise Architecture Visualization platform.

## 📋 Table of Contents

1. [General Questions](#general-questions)
2. [Data Import & Export](#data-import--export)
3. [Visualization & Navigation](#visualization--navigation)
4. [Analytics & Reporting](#analytics--reporting)
5. [Performance & Technical Issues](#performance--technical-issues)
6. [Security & Access](#security--access)
7. [Collaboration Features](#collaboration-features)
8. [Troubleshooting](#troubleshooting)

## ❓ General Questions

### Q: What is Enterprise Architecture Visualization?

**A:** Enterprise Architecture Visualization is a comprehensive platform that helps organizations visualize, analyze, and manage their enterprise architecture. It provides interactive tools for mapping business capabilities, systems, and relationships in a hierarchical structure.

**Key Features:**
- Interactive tree visualization
- Analytics and health scoring
- Collaboration tools
- Export and sharing capabilities
- Performance monitoring

### Q: What file formats are supported for data import?

**A:** The platform supports the following file formats:

**Primary Format:**
- **Excel (.xlsx, .xls)**: Full feature support with validation

**Secondary Formats:**
- **CSV (.csv)**: Basic import with limited features
- **JSON (.json)**: Advanced users and API integrations

**Recommended:** Use Excel format for best results and full feature access.

### Q: What are the system requirements?

**A:** 

**Minimum Requirements:**
- Modern web browser (Chrome 90+, Firefox 88+, Safari 14+, Edge 90+)
- 4GB RAM
- 2GB free disk space
- Internet connection for initial setup

**Recommended Requirements:**
- Chrome 100+ or Firefox 100+
- 8GB RAM
- 5GB free disk space
- High-speed internet connection

### Q: Is there a limit on the number of entities I can import?

**A:** 

**Performance Guidelines:**
- **Small datasets**: Up to 100 entities (optimal performance)
- **Medium datasets**: 100-500 entities (good performance)
- **Large datasets**: 500-2000 entities (acceptable performance)
- **Very large datasets**: 2000+ entities (may experience slower performance)

**Recommendations:**
- Break very large datasets into smaller, logical groups
- Use filters to focus on specific areas
- Consider using the advanced optimization features

### Q: Can I use the application offline?

**A:** Yes, the application includes Progressive Web App (PWA) features that allow offline functionality:

**Offline Capabilities:**
- View previously loaded data
- Navigate existing visualizations
- Access cached analytics
- Use basic features without internet

**Limitations:**
- Cannot import new data while offline
- Cannot export data while offline
- Cannot sync changes while offline
- Some advanced features may be limited

## 📊 Data Import & Export

### Q: What columns are required in my Excel file?

**A:** The following columns are required:

**Required Fields:**
- **Entity ID**: Unique identifier (e.g., EA001, SYS001)
- **Entity Name**: Display name (e.g., Customer Portal, HR System)
- **Layer**: Architecture layer (Strategic, Tactical, Operational, Support)
- **Domain**: Business domain (Customer Management, Finance, HR, etc.)

**Optional Fields:**
- Description, Parent ID, Dependencies, Status, Owner, Technology, Cost, Risk Level, etc.

### Q: How do I create the correct Excel format?

**A:** 

**Option 1: Use Our Templates**
1. Download the appropriate template from the Templates section
2. Fill in your data following the template structure
3. Save as .xlsx format
4. Import into the application

**Option 2: Create Your Own**
1. Create a new Excel file
2. Add the required column headers
3. Populate your data
4. Ensure all required fields are filled
5. Save as .xlsx format

### Q: What happens if my data has validation errors?

**A:** The system will:

1. **Detect Errors**: Identify validation issues during import
2. **Show Error Report**: Display detailed error information
3. **Allow Correction**: Let you fix errors and re-import
4. **Partial Import**: Import valid data while skipping invalid entries

**Common Validation Errors:**
- Missing required fields
- Invalid Entity ID format
- Duplicate Entity IDs
- Invalid Layer or Domain values
- Circular references in relationships

### Q: Can I export my data back to Excel?

**A:** Yes, you can export data in multiple formats:

**Export Options:**
- **Excel (.xlsx)**: Full data with formatting
- **CSV (.csv)**: Simple text format
- **JSON (.json)**: Structured data format
- **PNG/SVG**: Image export of visualization

**Export Features:**
- Select specific entities to export
- Include or exclude metadata
- Choose export format
- Download or share exported files

### Q: How do I handle large datasets efficiently?

**A:** 

**Best Practices:**
1. **Break into Logical Groups**: Import related entities together
2. **Use Filters**: Focus on specific layers or domains
3. **Optimize Data**: Remove unnecessary fields
4. **Use Templates**: Follow the provided templates
5. **Validate First**: Check data quality before import

**Performance Tips:**
- Keep Entity IDs short and simple
- Use consistent naming conventions
- Minimize complex relationships initially
- Add metadata gradually

## 🎨 Visualization & Navigation

### Q: How do I navigate the tree visualization?

**A:** 

**Basic Navigation:**
- **Click nodes**: Select and view details
- **Click arrows**: Expand/collapse branches
- **Mouse wheel**: Zoom in/out
- **Click and drag**: Pan around the canvas
- **Double-click**: Center view on node

**Advanced Navigation:**
- **Search bar**: Find specific entities
- **Layer toggles**: Show/hide architecture layers
- **Domain filters**: Filter by business domains
- **Zoom controls**: Precise zoom controls

### Q: What do the different node colors mean?

**A:** 

**Layer-based Colors:**
- 🔵 **Blue**: Strategic layer (business capabilities)
- 🟢 **Green**: Tactical layer (business processes)
- 🟡 **Yellow**: Operational layer (applications)
- 🔴 **Red**: Support layer (infrastructure)

**Status-based Colors:**
- 🟢 **Green**: Active entities
- 🟡 **Yellow**: Planned entities
- 🔴 **Red**: Deprecated entities
- ⚪ **Gray**: Retired entities

### Q: How do I find specific entities quickly?

**A:** 

**Search Features:**
1. **Quick Search**: Type in the search bar
2. **Advanced Search**: Use search operators
3. **Filter by Layer**: Show specific architecture layers
4. **Filter by Domain**: Show specific business domains
5. **Filter by Status**: Show entities by status

**Search Operators:**
- `"exact phrase"`: Search for exact phrase
- `layer:strategic`: Filter by layer
- `domain:finance`: Filter by domain
- `status:active`: Filter by status

### Q: Can I customize the visualization appearance?

**A:** Yes, you can customize several aspects:

**Visual Customization:**
- **Theme**: Light, dark, or system theme
- **Node Size**: Adjust node display size
- **Color Scheme**: Customize color preferences
- **Layout**: Choose different layout algorithms
- **Labels**: Show/hide node labels

**Advanced Customization:**
- **Custom Icons**: Add custom node icons
- **Custom Colors**: Define custom color schemes
- **Custom Layouts**: Create custom layout algorithms
- **Export Styles**: Save custom visualization styles

## 📈 Analytics & Reporting

### Q: What is the Health Score and how is it calculated?

**A:** The Health Score is a comprehensive assessment of your enterprise architecture quality:

**Health Score Components:**
- **Completeness** (25%): Data completeness and quality
- **Consistency** (25%): Naming and classification consistency
- **Connectivity** (25%): Relationship density and quality
- **Currency** (15%): Data freshness and updates
- **Compliance** (10%): Alignment with standards

**Score Interpretation:**
- 🟢 **90-100%**: Excellent health
- 🟡 **70-89%**: Good health, minor improvements needed
- 🟠 **50-69%**: Fair health, significant improvements needed
- 🔴 **0-49%**: Poor health, major improvements required

### Q: How do I improve my Health Score?

**A:** 

**Quick Improvements:**
1. **Fill Missing Data**: Add descriptions, owners, technology info
2. **Fix Relationships**: Define parent-child relationships
3. **Add Dependencies**: Specify entity dependencies
4. **Update Status**: Mark entities as active/deprecated
5. **Add Metadata**: Include cost, risk, tags

**Advanced Improvements:**
1. **Standardize Naming**: Use consistent naming conventions
2. **Classify Properly**: Ensure correct layer/domain classification
3. **Document Interfaces**: Add integration information
4. **Update Regularly**: Keep data current
5. **Validate Relationships**: Ensure logical relationships

### Q: What is Dependency Analysis and why is it important?

**A:** Dependency Analysis helps you understand the relationships and impacts between entities:

**Key Features:**
- **Critical Paths**: Identify critical dependency chains
- **Bottlenecks**: Find performance bottlenecks
- **Single Points of Failure**: Identify risky dependencies
- **Impact Assessment**: Understand change impacts

**Business Value:**
- **Risk Management**: Identify and mitigate risks
- **Change Planning**: Plan changes with confidence
- **Performance Optimization**: Optimize system performance
- **Resource Planning**: Plan resource allocation

### Q: How accurate are the analytics and reports?

**A:** 

**Accuracy Factors:**
- **Data Quality**: Better data = more accurate analytics
- **Data Completeness**: More complete data = better insights
- **Relationship Quality**: Accurate relationships = better analysis
- **Update Frequency**: Current data = more relevant insights

**Limitations:**
- Analytics are based on imported data only
- Cannot analyze external systems not in the data
- Historical trends require regular data updates
- Predictive analytics are estimates based on current data

## ⚡ Performance & Technical Issues

### Q: The application is running slowly. What can I do?

**A:** 

**Immediate Solutions:**
1. **Refresh the page**: Clear temporary issues
2. **Close other tabs**: Free up browser memory
3. **Clear browser cache**: Remove cached data
4. **Use filters**: Reduce visible data
5. **Zoom out**: Reduce rendering complexity

**Long-term Solutions:**
1. **Upgrade browser**: Use the latest browser version
2. **Increase RAM**: Add more system memory
3. **Use SSD**: Faster storage improves performance
4. **Optimize data**: Remove unnecessary data
5. **Use smaller datasets**: Break large datasets into smaller groups

### Q: I'm getting error messages. What should I do?

**A:** 

**Common Error Solutions:**

**"File format not supported"**
- Ensure file is .xlsx or .xls format
- Check file isn't corrupted
- Try re-saving the file

**"Validation errors found"**
- Review the error report
- Fix data issues
- Re-import corrected data

**"Browser not supported"**
- Update to latest browser version
- Try a different browser
- Check browser settings

**"Memory error"**
- Close other browser tabs
- Restart browser
- Reduce dataset size

### Q: Can I use the application on mobile devices?

**A:** 

**Mobile Support:**
- **Responsive Design**: Works on tablets and phones
- **Touch Navigation**: Touch-friendly interface
- **PWA Features**: Can be installed as app
- **Offline Access**: Works without internet

**Limitations:**
- **Screen Size**: Complex visualizations may be difficult on small screens
- **Performance**: May be slower on older devices
- **Features**: Some advanced features may be limited
- **Data Size**: Large datasets may be challenging

**Recommendations:**
- Use tablets for better experience
- Focus on specific areas rather than full visualization
- Use search and filters to navigate
- Export images for detailed viewing

### Q: How do I report bugs or request features?

**A:** 

**Reporting Issues:**
1. **Check FAQ**: Look for existing solutions
2. **Search Documentation**: Review user manual
3. **Contact Support**: Email support@enterprise-arch-viz.com
4. **Use Feedback Form**: Submit via feedback form
5. **Community Forum**: Post on user forum

**Bug Report Template:**
- **Description**: Clear description of the problem
- **Steps to Reproduce**: Step-by-step instructions
- **Expected vs Actual**: What you expected vs what happened
- **Environment**: Browser, OS, data size
- **Screenshots**: Visual evidence of the issue

## 🔒 Security & Access

### Q: Is my data secure?

**A:** 

**Security Measures:**
- **Data Encryption**: All data encrypted in transit and at rest
- **Access Controls**: Role-based access control
- **Audit Logging**: All actions logged and monitored
- **Regular Backups**: Automatic data backups
- **Security Scanning**: Regular vulnerability scans

**Data Privacy:**
- **Your Data**: You own and control your data
- **No Sharing**: Data is not shared with third parties
- **Export Rights**: You can export your data anytime
- **Deletion Rights**: You can delete your data anytime

### Q: Can I control who has access to my data?

**A:** 

**Access Control Options:**
- **User Roles**: Admin, Editor, Viewer, Commenter
- **Permission Levels**: Full access, read-only, comment-only
- **Shareable Links**: Control link permissions and expiration
- **Team Management**: Add/remove team members
- **Activity Logging**: Track who accessed what and when

**Sharing Options:**
- **Private**: Only you can access
- **Team**: Specific team members can access
- **Organization**: All organization members can access
- **Public**: Anyone with link can access (read-only)

### Q: What happens if I forget my password?

**A:** 

**Password Recovery:**
1. **Click "Forgot Password"**: On login page
2. **Enter Email**: Provide your registered email
3. **Check Email**: Look for password reset link
4. **Reset Password**: Create new password
5. **Login**: Use new password to access account

**Security Tips:**
- Use strong, unique passwords
- Enable two-factor authentication
- Keep recovery email current
- Don't share passwords
- Log out from shared devices

## 👥 Collaboration Features

### Q: How do I share my architecture with others?

**A:** 

**Sharing Methods:**
1. **Shareable Links**: Generate links for specific views
2. **Export Images**: Export visualizations as images
3. **Export Reports**: Generate PDF reports
4. **Team Access**: Grant team member access
5. **Public Views**: Create public read-only views

**Link Types:**
- **View Only**: Read-only access to current view
- **Comment**: Can view and add comments
- **Edit**: Full editing capabilities
- **Expiring**: Links that expire after set time

### Q: Can multiple people work on the same architecture?

**A:** 

**Collaboration Features:**
- **Real-time Updates**: See changes as they happen
- **Version Control**: Track changes and versions
- **Comments**: Add comments and annotations
- **Reviews**: Submit and approve changes
- **Activity Log**: Track all changes and activities

**Workflow:**
1. **Create Version**: Make changes in new version
2. **Submit for Review**: Submit changes for approval
3. **Review Process**: Reviewers can comment and approve
4. **Publish Changes**: Approved changes go live
5. **Track History**: Full history of all changes

### Q: How do I add comments and annotations?

**A:** 

**Adding Comments:**
1. **Select Entity**: Click on entity to select
2. **Add Comment**: Click "Add Comment" button
3. **Write Comment**: Enter title and content
4. **Set Priority**: Choose priority level
5. **Add Tags**: Add relevant tags
6. **Submit**: Comment appears on entity

**Comment Types:**
- **Note**: General information
- **Issue**: Problem or concern
- **Suggestion**: Improvement idea
- **Question**: Clarification needed

**Managing Comments:**
- **View All**: See all comments in sidebar
- **Filter**: Filter by type, priority, author
- **Reply**: Add replies to comments
- **Resolve**: Mark comments as resolved

## 🛠️ Troubleshooting

### Q: My data won't import. What should I check?

**A:** 

**Common Import Issues:**

**File Format Issues:**
- ✅ Ensure file is .xlsx or .xls format
- ✅ Check file isn't corrupted
- ✅ Try re-saving the file
- ✅ Use provided templates

**Data Structure Issues:**
- ✅ Check required columns are present
- ✅ Verify column names match exactly
- ✅ Ensure Entity IDs are unique
- ✅ Check for empty required fields

**Validation Issues:**
- ✅ Review error messages
- ✅ Fix data format issues
- ✅ Remove invalid characters
- ✅ Check Layer/Domain values

### Q: The visualization isn't displaying correctly. What can I do?

**A:** 

**Display Issues:**

**Browser Issues:**
- ✅ Update to latest browser version
- ✅ Clear browser cache and cookies
- ✅ Try different browser
- ✅ Check browser settings

**Data Issues:**
- ✅ Check data has required fields
- ✅ Verify relationships are correct
- ✅ Ensure Entity IDs are unique
- ✅ Check for circular references

**Performance Issues:**
- ✅ Reduce dataset size
- ✅ Use filters to show fewer entities
- ✅ Close other browser tabs
- ✅ Restart browser

### Q: I can't access the application. What should I do?

**A:** 

**Access Issues:**

**Login Problems:**
- ✅ Check username and password
- ✅ Try password reset
- ✅ Check email for verification
- ✅ Contact support if locked out

**Connection Issues:**
- ✅ Check internet connection
- ✅ Try different network
- ✅ Check firewall settings
- ✅ Try accessing from different device

**Browser Issues:**
- ✅ Update browser
- ✅ Clear cache and cookies
- ✅ Disable browser extensions
- ✅ Try incognito/private mode

### Q: How do I get help when I'm stuck?

**A:** 

**Help Resources:**

**Self-Service:**
1. **Check FAQ**: This document
2. **User Manual**: Complete user guide
3. **Video Tutorials**: Step-by-step videos
4. **Community Forum**: User community

**Direct Support:**
1. **Email Support**: support@enterprise-arch-viz.com
2. **Live Chat**: Available during business hours
3. **Phone Support**: +1-555-ARCH-VIZ
4. **Feedback Form**: Submit feature requests

**Emergency Support:**
- **Critical Issues**: Call support line
- **Data Loss**: Contact support immediately
- **Security Issues**: Report to security team
- **System Outages**: Check status page

---

## 📞 Still Need Help?

If you couldn't find the answer to your question in this FAQ, please:

1. **Search the Documentation**: Check the [User Manual](../user-manual/README.md)
2. **Check Known Issues**: Review [Common Issues](issues.md)
3. **Contact Support**: Email support@enterprise-arch-viz.com
4. **Community Forum**: Post on the [user forum](https://community.enterprise-arch-viz.com)

**Support Hours:**
- **Monday-Friday**: 9:00 AM - 6:00 PM EST
- **Weekend**: Emergency support only
- **Holidays**: Limited support availability

---

**Last Updated**: December 2024  
**FAQ Version**: 1.0.0 