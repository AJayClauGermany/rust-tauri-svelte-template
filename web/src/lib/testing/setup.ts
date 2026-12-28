import { configure } from "@testing-library/svelte";

// The first call to the backend also loads it, which takes longer on a busy computer.
configure({ asyncUtilTimeout: 10_000 });
