# Contending Authors Collection Status

## 🎯 **Priority Collection Targets**

### **📊 Current Status Overview**
| Author | Priority | Target Words | Status | Progress |
|--------|----------|-------------|--------|----------|
| **Joseph Smith** | 🔥 CRITICAL | 75,000 | 🔄 In Progress | Manual collection needed |
| **Sidney Rigdon** | 🔥 CRITICAL | 80,000 | 🔄 In Progress | Pre-1830 sermons essential |
| **Oliver Cowdery** | 🟡 MEDIUM | 90,000 | 📋 Planned | Historical archives |
| **Solomon Spalding** | 🟡 MEDIUM | 45,000 | 📋 Planned | Single work available |

---

## 🚀 **Immediate Actions Required**

### **Week 1-2: Joseph Smith (HIGHEST PRIORITY)**
**📂 Target**: Personal writings, letters, journal entries (non-Book of Mormon)

#### **Primary Sources**:
1. **Joseph Smith Papers Project** (josephsmithpapers.org)
   - 🎯 Liberty Jail letters to Emma Smith
   - 🎯 Personal journal entries (in his own hand)
   - 🎯 Letters to church members and family

2. **Specific High-Value Documents**:
   - Letters from Liberty Jail (1838-1839)
   - 1832 History (personal account)
   - Personal correspondence (1830s-1840s)
   - Non-revelatory writings

#### **Action Items**:
- [ ] Access JSP digital collections
- [ ] Download personal letters collection
- [ ] Focus on verified autograph documents
- [ ] Exclude dictated material

### **Week 3-4: Sidney Rigdon (CRITICAL FOR THEORY TESTING)**
**📂 Target**: Pre-1830 sermons and writings (essential for Spalding-Rigdon theory)

#### **Primary Sources**:
1. **Disciples of Christ Historical Society** (Nashville, TN)
   - 🎯 Pre-1830 sermons and addresses
   - 🎯 Campbell-Rigdon correspondence
   - 🎯 Restoration movement writings

2. **Western Reserve Historical Society** (Cleveland, OH)
   - 🎯 Ohio religious history collections
   - 🎯 Local church records from 1820s

#### **Action Items**:
- [ ] Contact DCHS research services
- [ ] Request pre-1830 sermon collections
- [ ] Search Campbell correspondence archives
- [ ] Verify dating of all materials

---

## 📋 **Collection Methodology**

### **Quality Standards**
✅ **Verified authorship** - No collaborative or dictated texts  
✅ **Authentic dating** - Contemporary or well-documented  
✅ **Sufficient length** - Minimum 500 words per text  
✅ **Clean transcription** - OCR verification required  

### **File Naming Convention**
```
[author]_[type]_[date]_[description].txt

Examples:
- js_letter_1839-03-20_to_emma_liberty_jail.txt
- sr_sermon_1828-11-15_restoration_christianity.txt
- oc_editorial_1835-07-01_messenger_advocate.txt
```

### **Metadata Requirements**
```
# [Author Name] - [Document Type]
# Date: YYYY-MM-DD
# Source: [Archive/Collection]
# Verification: [Authorship confidence level]
# Context: [Historical circumstances]
```

---

## 📞 **Archive Contacts & Resources**

### **Joseph Smith Materials**
- **Joseph Smith Papers Project**: https://josephsmithpapers.org
- **Church History Library**: Salt Lake City, UT
- **Community of Christ Archives**: Independence, MO

### **Sidney Rigdon Materials**  
- **Disciples of Christ Historical Society**: Nashville, TN (615-327-1444)
- **Western Reserve Historical Society**: Cleveland, OH
- **Alexander Campbell Papers**: Bethany College, WV

### **Oliver Cowdery Materials**
- **Church History Library**: LDS materials
- **Community of Christ Archives**: RLDS perspective
- **Legal archives**: Court records from multiple states

### **Solomon Spalding Materials**
- **Oberlin College Archives**: Original "Manuscript Story"
- **Published transcriptions**: Academic works and studies

---

## ⏱️ **Timeline & Milestones**

### **Month 1: Critical Authors**
- **Weeks 1-2**: Joseph Smith collection (target: 25,000+ words)
- **Weeks 3-4**: Sidney Rigdon pre-1830 materials (target: 20,000+ words)

### **Month 2: Supporting Authors** 
- **Weeks 5-6**: Oliver Cowdery correspondence (target: 15,000+ words)
- **Weeks 7-8**: Solomon Spalding + quality control (target: 40,000 words)

### **Success Metrics**
- **Minimum viable**: 100,000 total words from all contending authors
- **Comprehensive**: 250,000+ total words with full coverage
- **Quality threshold**: 80%+ verified individual authorship

---

## 🔄 **Integration with Analysis Pipeline**

### **Processing Workflow**
1. **Raw collection** → `data/raw/contending_authors/`
2. **Quality verification** → Metadata validation
3. **Text cleaning** → `src/preprocessing.py`
4. **Feature extraction** → `src/feature_extraction.py`
5. **Analysis integration** → Compare with BoM sections

### **Expected Analysis Capabilities**
- **Direct attribution testing** - BoM sections → candidate authors
- **Spalding-Rigdon theory validation** - Pre-1830 Rigdon vs. BoM
- **Statistical confidence** - Reliable predictions with error bounds
- **Comparative analysis** - Multiple author discrimination

---

## 📊 **Success Indicators**

### **Data Quality Checkpoints**
- [ ] **Authorship verification** for all major texts
- [ ] **Temporal accuracy** (especially pre-1830 materials)
- [ ] **Sufficient corpus size** for statistical reliability
- [ ] **Clean transcriptions** with minimal OCR errors

### **Analysis Readiness**
- [ ] **Feature extraction** successful for all authors
- [ ] **ML classification** achieves baseline accuracy
- [ ] **Cross-validation** produces stable results
- [ ] **Statistical significance** testing validates findings

**🎯 Goal**: Enable high-confidence authorship attribution analysis of Book of Mormon sections based on comprehensive stylometric comparison with verified candidate author writings.
