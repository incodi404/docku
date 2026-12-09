type LLM_Version = {
    version: string
}

type Models = {
    name: string
    model: string
    remote_model: string
    remote_host: string
}

type Models_List = {
    models: Models[]
}

export {
    LLM_Version,
    Models_List
}