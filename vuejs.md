# Vue.js Q&A

## 1. Vue.js Reactivity and Common Change Tracking Issues  
Vue.js reactivity automatically updates the DOM when data changes using getters/setters (Vue 2) or Proxies (Vue 3).  

### Common Issues:  
- **Non-reactive Properties**: New properties added after creation aren’t tracked. Fix:  
  - Vue 2: `Vue.set(obj, 'key', value)`  
  - Vue 3: Use `reactive()` or `ref()`.  
- **Array Changes**: Direct index assignment (e.g., `arr[0] = val`) isn’t tracked. Fix:  
  - Use array methods (`push`, `splice`) or `Vue.set()`.  
- **Async Updates**: DOM updates are batched; use `nextTick()` to access post-update DOM.  

---

## 2. Data Flow Between Components  
- **Parent → Child**: Via **props** (one-way binding).  
- **Child → Parent**: Emit events (`$emit`) + `@event` listener.  
- **Sibling/Distant Components**:  
  - **Global state** (Pinia/Vuex) or **event bus** (less recommended).  
- **Two-Way Binding**: `v-model` (sugar for `:value` + `@input`).  

---

## 3. Common Memory Leaks in Vue.js Apps  
| Cause                          | Solution                                  |
|--------------------------------|------------------------------------------|
| Uncleared event listeners      | Remove in `beforeUnmount()`: `off()` or `removeEventListener`. |
| Stored component references    | Nullify refs in `unmounted()`.           |
| Vuex/Pinia subscriptions       | Call the unsubscribe function.           |

---

## 4. Best State Management Options  
1. **Pinia** (Modern default):  
   - Composition/Options API, TypeScript, modular stores.  
2. **Vuex** (Legacy):  
   - Centralized state (mutations/actions), more boilerplate.  
3. **Composables**:  
   - Lightweight (`ref`/`reactive`) for small apps.  

---

## 5. Pre-rendering vs. Server-Side Rendering (SSR)  
| Feature          | Pre-rendering                     | SSR                              |
|------------------|-----------------------------------|----------------------------------|
| **When**         | Build-time (static HTML)          | Runtime (per-request HTML)       |
| **Use Case**     | Blogs, marketing sites            | Dynamic apps (SEO, fast load)    |
| **Tools**        | `vite-plugin-ssr`, Nuxt.js        | Nuxt.js, `@vue/server-renderer`  |