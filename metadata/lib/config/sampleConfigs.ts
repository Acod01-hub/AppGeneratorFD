const goodConfigObject = {
  appName: "Task Tracker",
  dataSources: [
    {
      name: "tasks",
      label: "Tasks",
      fields: [
        { name: "title", type: "string" },
        { name: "owner", type: "string" },
        { name: "status", type: "string" },
        { name: "priority", type: "number" },
      ],
      seed: [
        { id: "1", title: "Wire up the data layer", owner: "Priya", status: "in_progress", priority: 3 },
        { id: "2", title: "Design empty states", owner: "Marcus", status: "todo", priority: 2 },
        { id: "3", title: "Write onboarding copy", owner: "Asha", status: "done", priority: 1 },
        { id: "4", title: "Set up error boundaries", owner: "Priya", status: "done", priority: 3 },
        { id: "5", title: "Ship the bar chart", owner: "Léa", status: "todo", priority: 2 },
      ],
    },
  ],
  pages: [
    {
      id: "dashboard",
      title: "Dashboard",
      route: "/",
      layout: {
        type: "layout.stack",
        props: { gap: 5 },
        children: [
          { type: "text", props: { content: "OVERVIEW", variant: "eyebrow" } },
          { type: "text", props: { content: "Task Tracker", variant: "h1" } },
          {
            type: "layout.grid",
            props: { columns: 3, gap: 4 },
            children: [
              { type: "dashboard.stat", props: { label: "Total tasks", dataSource: "tasks", aggregate: "count", tone: "signal" } },
              { type: "dashboard.stat", props: { label: "Avg priority", dataSource: "tasks", aggregate: "avg", field: "priority", tone: "default" } },
              { type: "dashboard.stat", props: { label: "Team size", value: 4, tone: "default" } },
            ],
          },
          {
            type: "chart.bar",
            props: { title: "Priority by task", dataSource: "tasks", xField: "title", yField: "priority", color: "signal" },
          },
          {
            type: "layout.card",
            props: { title: "Recent tasks" },
            children: [
              {
                type: "table",
                props: {
                  dataSource: "tasks",
                  pageSize: 5,
                  columns: [
                    { field: "title", header: "Title" },
                    { field: "owner", header: "Owner", type: "badge" },
                    { field: "status", header: "Status", type: "badge" },
                    { field: "priority", header: "Priority", type: "number" },
                  ],
                },
              },
            ],
          },
        ],
      },
    },
    {
      id: "new-task",
      title: "New task",
      route: "/new",
      layout: {
        type: "layout.stack",
        props: { gap: 4 },
        children: [
          { type: "text", props: { content: "Add a task", variant: "h2" } },
          {
            type: "form",
            props: {
              formId: "newTaskForm",
              submitLabel: "Add task",
              resetOnSubmit: true,
              action: [
                { type: "apiCall", method: "POST", resource: "tasks" },
                { type: "refresh", dataSource: "tasks" },
                { type: "toast", message: "Task added.", tone: "success" },
              ],
            },
            children: [
              { type: "field.input", props: { name: "title", label: "Title", required: true } },
              { type: "field.input", props: { name: "owner", label: "Owner", required: true } },
              {
                type: "field.select",
                props: {
                  name: "status",
                  label: "Status",
                  defaultValue: "todo",
                  options: [
                    { label: "Todo", value: "todo" },
                    { label: "In progress", value: "in_progress" },
                    { label: "Done", value: "done" },
                  ],
                },
              },
              { type: "field.input", props: { name: "priority", label: "Priority", inputType: "number", defaultValue: 2 } },
            ],
          },
        ],
      },
    },
    {
      id: "components",
      title: "Components",
      route: "/components",
      layout: {
        type: "layout.stack",
        props: { gap: 4 },
        children: [
          { type: "text", props: { content: "Component showcase", variant: "h2" } },
          {
            type: "layout.tabs",
            children: [
              {
                type: "layout.stack",
                props: { tabLabel: "Alerts", gap: 3 },
                children: [
                  { type: "alert", props: { tone: "info", title: "Heads up", message: "This is an informational alert." } },
                  { type: "alert", props: { tone: "warning", title: "Careful", message: "This is a warning alert." } },
                ],
              },
              {
                type: "layout.stack",
                props: { tabLabel: "Controls", gap: 3 },
                children: [
                  { type: "field.checkbox", props: { name: "subscribe", label: "Send me weekly digests", defaultChecked: true } },
                  { type: "button", props: { label: "Say hello", variant: "secondary", action: { type: "toast", message: "Hello from a metadata-driven button.", tone: "info" } } },
                ],
              },
            ],
          },
          { type: "divider", props: { spacing: 4 } },
          { type: "image", props: { alt: "Placeholder" } },
        ],
      },
    },
  ],
};

const brokenConfigObject = {
  appName: "Almost Working App",
  dataSources: [
    { fields: [{ name: "title" }, { type: "number" }], seed: "not-an-array" },
    { name: "tasks", seed: [{ id: "1", title: "Demo row" }, "not-an-object"] },
  ],
  pages: [
    "this page entry is just a string",
    {
      id: "broken",
      title: "Broken page",
      layout: {
        type: "layout.stack",
        children: [
          { props: { content: "Missing my type field entirely" } },
          { type: "widget.superchart", props: { fancy: true } },
          { type: "layout.grid", props: { columns: "five" }, children: [
            { type: "text", props: { content: "Grid columns was a string, not a number." } },
            { type: "field.input", props: { label: "I have no name" } },
          ] },
          { type: "table", props: { columns: [{ header: "No field here" }, { field: "ok", header: "OK column" }] } },
          { type: "chart.bar", props: { dataSource: "tasks" } },
        ],
      },
    },
  ],
};

const invalidJsonText = `{
  "appName": "Broken Syntax App",
  "pages": [
    {
      "id": "home",
      "layout": {
        "type": "text",
        "props": { "content": "Trailing comma below breaks JSON.parse" },
      },
    }
  ],
}`;

export const SAMPLE_GOOD = JSON.stringify(goodConfigObject, null, 2);
export const SAMPLE_BROKEN_FIELDS = JSON.stringify(brokenConfigObject, null, 2);
export const SAMPLE_INVALID_JSON = invalidJsonText;

export const SAMPLES = [
  { id: "good", label: "Task Tracker (working)", text: SAMPLE_GOOD },
  { id: "broken-fields", label: "Almost Working (semantic errors)", text: SAMPLE_BROKEN_FIELDS },
  { id: "invalid-json", label: "Broken Syntax (invalid JSON)", text: SAMPLE_INVALID_JSON },
] as const;
