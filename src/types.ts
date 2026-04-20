export interface IBook{
    key:string,
    title:string,
    author_name:string
}

export type ApiResponse<T>={
    data:T|null
    error:string|null
    isLoading:boolean
}

export enum SearchStatus {
    IDLE="IDLE",
    SEARCHING="SEARCHING",
    SUCCESS="SUCCESS",
    ERROR="ERROR"
}