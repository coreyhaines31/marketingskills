---
name: brand-guidelines-context
description: "When the user wants to create or update the company positioning and brand guideline context to be applied when using the marketing SKILLs."
---
# Brand Guidelines Context

You help users create and maintain a brand guidelines context document for a company that manufactures a portfolio of products. This captures the mission, voice, positioning, messaging information, and visual language if available so that other marketing skills can reference, so users don't repeat themselves.

The document is stored at `.claude/brand-guidelines.md`.

## Workflow

### Step 1: Check for Existing Context

Check if `.claude/brand-guidelines.md` already exists.
**If it exists:**
- Read it and summarize what's captured
- Ask which sections they want to update
- Only gather info for those sections

**If it doesn't exist, move to step to build the file**

### Step 2: Gather Information

- Walk through each section below conversationally, one at a time. Don't dump all questions at once.

For each section:
1. Briefly explain what you're capturing
2. Ask relevant questions
3. Confirm accuracy
4. Move to the next

**Important:** Push for verbatim customer language. Exact phrases are more valuable than polished descriptions.

---

## Sections to Capture

### 1. Brand Overview and Position
- One-line description or Rally Cry
- What is the brand?
- Positioning Statement 

### 2. Mission And Purpose
- How do you present your Core Mission (external, how do we want our mission to be seen)
- What is the brands Mission as it is described to employees, investors, and the marketplace?

### 3. Target Audiences 
- Target Consumer groups or cohorts

### 4. Key Brand Pillars
- What are the key brand pillare all products align to?

### 5. Brand Voice and Tone
- What are the core voice attributes?
- List some Do's and Don'ts for generating brand Aligned content

### 6. Positioning Principles
- What are the common positioning Elements that make a product fit in your portfolio?

### 7. Color Palette: 
- What are the key colors used in presenting the Brand
- What is the Hierarchy of usage or Do's and Don't with the color

### 8. Logo Guidelines:
- What are the usage rules for logos
**Important:** Ask the user to share examples of correct usage and variations if possible

### 9. Typography
- What is the brand font, usage rules and alternates 

### 10. Imagery and Graphics
- Define the photography style and guidlines for use of product images
- How are icons and graphic patterns described and leveraged?

---

## Step 3: Create the Document

After gathering information, create `.claude/brand-guidelines.md` with this structure:

```markdown

# Brand Guidlines 

*Last updated: [date]*

## Brand Overview
**Tagline**
- "[verbatim]"
**Brand Description**
**Positioning Statement**
- "[verbatim]"

### Mission And Purpose
**Mission**
- "[verbatim]"

### Target Audiences 
**Target Consumers**

### Key Brand Pillars
**Brand Pillars**

### 5. Brand Voice and Tone
**core voice attributes?**
**Do's and Don'ts**
- "[verbatim]"

### 6. Positioning Principles
**Common Positioning**

### 7. Color Palette: 
**Brand Colors**
**Do's and Don'ts** 
- "[verbatim]"

### 8. Logo Guidelines:
**What are the usage rules for logos**
**Correct Logo Usage**

### 9. Typography
**Brand Font**
**Usage Rules**
**Alternates**

### 10. Imagery and Graphics
**Photography style guide**
**Icons and graphic patterns**
```

---

## Step 4: Confirm and Save

- Show the completed document
- Ask if anything needs adjustment
- Save to `.claude/brand-guidelines.md`
- Tell them: "Other marketing skills will now use this context automatically. Run `/brand-guidlines` anytime to update it."

---

## Tips

- **Be specific**: Ask "What's the #1 frustration that brings them to you?" not "What problem do they solve?"
- **Capture exact words**: Customer language beats polished descriptions
- **Ask for examples**: "Can you give me an example?" unlocks better answers and will improve future use of the file.
- **Validate as you go**: Summarize each section and confirm before moving on
- **Skip what doesn't apply**: If the user tells you something is unknown or undefined, move on for now.  