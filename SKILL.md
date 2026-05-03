# Generate AI Assistant Config

Use this skill when asked to generate an `AIAssistantConfig` for the `formflow-ai-assistant` package. This skill guides you through analyzing an application's codebase and creating a comprehensive configuration file.

## When to Use

- User asks to "generate AI assistant config"
- User wants to "onboard" an app to the AI assistant
- User asks to "create config for the chatbot"
- User wants to integrate the AI assistant into a new application

## Prerequisites

Before starting, confirm:
1. The target application uses `react-hook-form` for form management
2. You have access to the application's source code
3. The user has installed `formflow-ai-assistant` package

## Step-by-Step Process

### Step 1: Identify Key Files

Search for these file patterns in the codebase:

```
# Form field constants
**/constants/**/*FormKeys.ts
**/constants/**/*formKeys.ts
**/constants/**/form*.ts

# Master data / dropdown options
**/constants/**/masterData.ts
**/constants/**/options.ts
**/constants/**/enums.ts
**/types/**/*.ts (look for enums)

# Tab components
**/*Tabs.tsx
**/*tabs.ts
**/constants/**/tabs.ts

# Table/grid components
**/components/**/Table*.tsx
**/components/**/Container*.tsx
**/pages/**/containers/**
**/pages/**/packages/**
```

### Step 2: Extract Form Fields

For each form field constant file found:

1. **Identify the field key pattern**:
   ```typescript
   // Common patterns:
   export const FIELD_NAME = 'formPath';
   export const formKeys = { FIELD_NAME: 'formPath' };
   export enum FormFields { FIELD_NAME = 'formPath' }
   ```

2. **Map to config format**:
   ```typescript
   fieldKey: {
     formPath: 'the.form.path',
     label: 'Human Readable Label',
     type: 'dropdown', // infer from usage
   }
   ```

3. **Determine field type** by looking at:
   - Component usage (TextField, Dropdown, DatePicker, etc.)
   - Validation rules
   - Default values

### Step 3: Extract Dropdown Options

For each master data or options file:

1. **Find option definitions**:
   ```typescript
   // Common patterns:
   export const TRANSPORT_MODES = { SEA: 'SEA', AIR: 'AIR' };
   export const transportModeOptions = [{ value: 'SEA', label: 'Sea' }];
   ```

2. **Create aliases** based on:
   - The value itself (lowercase)
   - Common synonyms
   - Industry terminology
   
   ```typescript
   options: [
     { 
       value: 'SEA', 
       aliases: ['sea', 'ocean', 'maritime', 'ship', 'vessel', 'sea freight'] 
     },
   ]
   ```

### Step 4: Extract Tab Structure

Look for tab definitions:

1. **Find tab constants or components**:
   ```typescript
   // Common patterns:
   const TABS = ['details', 'cargo', 'documents'];
   <Tabs><Tab id="details">...</Tab></Tabs>
   export const TAB_KEYS = { DETAILS: 'details' };
   ```

2. **Identify nested tabs** by looking for:
   - Tabs rendered inside TabPanel components
   - Conditional tab rendering based on parent tab
   - Sub-tab constants

3. **Create aliases** for natural navigation:
   ```typescript
   { id: 'shipmentDetails', label: 'Shipment Details', aliases: ['details', 'main', 'general'] }
   ```

### Step 5: Extract Table Schemas

For tables (containers, packages, line items, etc.):

1. **Find table column definitions**:
   ```typescript
   // Common patterns:
   const columns = [{ accessor: 'containerCode', Header: 'Type' }];
   const containerFields = { CONTAINER_CODE: 'containerCode' };
   ```

2. **Identify the tab path** where the table lives

3. **Map table fields** with their types and options

### Step 6: Generate the Config File

Create `src/ai-assistant/config.ts` with this structure:

```typescript
import type { AIAssistantConfig } from 'formflow-ai-assistant';

export const aiConfig: AIAssistantConfig = {
  appType: '[app-name]',
  appDescription: '[Description based on app purpose]',
  
  fields: {
    // All extracted fields
  },
  
  tabs: {
    main: [/* main tabs */],
    nested: {
      // nested tabs by parent
    },
  },
  
  tables: {
    // table definitions
  },
  
  examples: [
    // 3-5 example conversations
  ],
};
```

### Step 7: Create Example Conversations

Generate 3-5 examples covering:

1. **Basic field setting**: "Set transport mode to sea"
2. **Multiple fields**: "Create an FCL export shipment"
3. **Tab navigation**: "Go to the containers tab"
4. **Table operations**: "Add a 40HC container with number MSKU1234567"
5. **Complex scenario**: "Add 2 containers, each with 25000 kg gross weight"

## Output Format

The generated config should:

1. Be saved to `src/ai-assistant/config.ts`
2. Include comprehensive field definitions
3. Have meaningful aliases for all dropdown options
4. Include tab structure with navigation aliases
5. Define all relevant tables
6. Have at least 3 example conversations

## Validation

After generating, suggest running:

```typescript
import { validateConfig } from 'formflow-ai-assistant';
import { aiConfig } from './config';

const errors = validateConfig(aiConfig);
if (errors.length > 0) {
  console.error('Config validation errors:', errors);
}
```

## Example Output

Here's a partial example for a shipment application:

```typescript
import type { AIAssistantConfig } from 'formflow-ai-assistant';

export const aiConfig: AIAssistantConfig = {
  appType: 'shipment',
  appDescription: 'Freight shipment management application for creating and managing ocean, air, and road shipments',
  
  fields: {
    transportMode: {
      formPath: 'transportMode',
      label: 'Transport Mode',
      type: 'dropdown',
      options: [
        { value: 'SEA', aliases: ['sea', 'ocean', 'maritime', 'ship', 'vessel'] },
        { value: 'AIR', aliases: ['air', 'flight', 'plane', 'aircraft'] },
        { value: 'ROA', aliases: ['road', 'truck', 'trucking', 'ground'] },
      ],
    },
    cargoType: {
      formPath: 'shipmentType',
      label: 'Cargo Type',
      type: 'dropdown',
      dependsOn: 'transportMode',
      options: [
        { value: 'FCL', aliases: ['fcl', 'full container'], availableWhen: { transportMode: 'SEA' } },
        { value: 'LCL', aliases: ['lcl', 'groupage'], availableWhen: { transportMode: 'SEA' } },
      ],
    },
    // ... more fields
  },
  
  tabs: {
    main: [
      { id: 'shipmentDetails', label: 'Shipment Details', aliases: ['details', 'main'] },
      { id: 'cargo', label: 'Cargo', aliases: ['cargo', 'containers'] },
    ],
    nested: {
      cargo: [
        { id: 'containers', label: 'Containers', aliases: ['containers', 'container list'] },
        { id: 'packages', label: 'Packages', aliases: ['packages', 'packing'] },
      ],
    },
  },
  
  tables: {
    containers: {
      tabPath: ['cargo', 'containers'],
      fields: {
        containerCode: {
          formPath: 'containerCode',
          label: 'Container Type',
          type: 'dropdown',
          options: [
            { value: '20GP', aliases: ['20 foot', '20ft'] },
            { value: '40HC', aliases: ['40 high cube', '40hc'] },
          ],
        },
        containerNumber: {
          formPath: 'containerNumber',
          label: 'Container Number',
          type: 'text',
        },
      },
    },
  },
  
  examples: [
    {
      user: "I'm building a sea shipment with FCL cargo",
      actions: [
        { type: 'SET_FIELD', field: 'transportMode', value: 'SEA' },
        { type: 'SET_FIELD', field: 'cargoType', value: 'FCL' },
      ],
    },
  ],
};
```

## Tips for Better Configs

1. **Be thorough with aliases**: Include industry jargon, abbreviations, and common misspellings
2. **Document dependencies**: If field B depends on field A, set `dependsOn: 'fieldA'`
3. **Use descriptive labels**: The AI uses labels to understand context
4. **Include edge cases in examples**: Show how to handle ambiguous requests
5. **Validate early**: Run validation before testing with the actual chatbot
